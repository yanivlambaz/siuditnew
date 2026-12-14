#!/usr/bin/env node
// Daily SEO article generator (shared engine, configured per site).
// Picks the next keyword, writes a Hebrew article with Claude, has a second
// Claude pass review it, runs local safety checks, and appends it to
// content/auto-articles/index.json, which the site renders with its own design.
// No npm dependencies. Node 18+.
//
// Env:
//   ANTHROPIC_API_KEY  required (unless MOCK=1)
//   MOCK=1             use a canned article (for testing the pipeline)
//   DRY_RUN=1          do everything except write files
//   FORCE=1            publish even if an article was already published today

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");
const CONFIG = JSON.parse(fs.readFileSync(path.join(HERE, "config.json"), "utf8"));
const KEYWORDS_PATH = path.join(HERE, "keywords.json");
const OUT_PATH = path.join(ROOT, "content", "auto-articles", "index.json");

const MOCK = process.env.MOCK === "1";
const DRY_RUN = process.env.DRY_RUN === "1";
const FORCE = process.env.FORCE === "1";
const API_KEY = process.env.ANTHROPIC_API_KEY;

const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jerusalem" }); // YYYY-MM-DD

const BASE_RULES = [
  "אסור לכתוב סכומי כסף, מחירים, אחוזים, מספרי שעות זכאות, ספי הכנסה או תאריכים של חוקים ותקנות. נתונים כאלה משתנים. במקום זה כתוב מה משפיע על הדבר והפנה למקור הרשמי (למשל אתר ביטוח לאומי, משרד הבריאות או פוליסת הביטוח) או לשיחה איתנו.",
  "אסור לתת הוראות טיפול רפואי, מינוני תרופות או המלצה על תרופה/משחה/מוצר ספציפיים. בנושאים רפואיים כתוב מנקודת המבט של המשפחה: מה לשים לב, מתי לפנות לרופא או לאחות, ואיך לארגן את העזרה. הוסף משפט שהמידע כללי ואינו מחליף ייעוץ רפואי.",
  "אסור להמציא סטטיסטיקות, מחקרים, ציטוטים, המלצות לקוחות או סיפורי מקרה כאילו הם אמיתיים.",
  "אסור להבטיח זמני הגעה, זמינות, החזרים או תוצאות.",
  "אסור להזכיר מתחרים בשמם או להשמיץ עובדים זרים, חברות או גופים ציבוריים.",
  "אסור לכתוב מספרי טלפון, כתובות אתרים או קישורים בטקסט – תיבת יצירת הקשר והקישורים מתווספים אוטומטית בעמוד.",
  "עברית תקנית וטבעית, משפטים קצרים, פסקאות של 2–4 משפטים. בלי אימוג'ים. בלי מילוי ריק ובלי חזרה על אותו רעיון.",
];
const RULES = [...BASE_RULES, ...(CONFIG.extraRules || [])];

function log(...a) { console.log("[autoblog]", ...a); }

// ---------- Anthropic API ----------
async function callTool({ model, system, user, tool, maxTokens = 10000 }) {
  if (MOCK) return mockResponse(tool.name);
  if (!API_KEY) throw new Error("ANTHROPIC_API_KEY is missing (add it under GitHub → Settings → Secrets and variables → Actions)");
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens,
          system,
          tools: [tool],
          tool_choice: { type: "tool", name: tool.name },
          messages: [{ role: "user", content: user }],
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        const err = new Error(`API ${res.status}: ${text.slice(0, 500)}`);
        if (res.status === 401 || res.status === 403 || res.status === 400) { err.fatal = true; }
        throw err;
      }
      const data = await res.json();
      const block = (data.content || []).find((b) => b.type === "tool_use");
      if (!block) throw new Error("No tool_use block in response");
      return block.input;
    } catch (e) {
      lastErr = e;
      log(`API attempt ${attempt} failed: ${e.message}`);
      if (e.fatal) break;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
  throw lastErr;
}

const serviceSlugs = CONFIG.services.map((s) => s.slug);
const citySlugs = CONFIG.cities.map((c) => c.slug);

const ARTICLE_TOOL = {
  name: "save_article",
  description: "Save the finished Hebrew article.",
  input_schema: {
    type: "object",
    properties: {
      title: { type: "string", description: "כותרת H1 בעברית, עד 65 תווים, כוללת את מילת המפתח או גרסה טבעית שלה" },
      slug: { type: "string", description: "slug באנגלית או בתעתיק לטיני, אותיות קטנות ומקפים בלבד, 3–7 מילים" },
      description: { type: "string", description: "תיאור מטא בעברית, 120–155 תווים, כולל את מילת המפתח" },
      category: { type: "string", enum: CONFIG.categories },
      intro: { type: "array", items: { type: "string" }, description: "2–3 פסקאות פתיחה. הראשונה עונה מיד על כוונת החיפוש ומכילה את מילת המפתח." },
      sections: {
        type: "array",
        description: "4–7 סעיפים. האחרון בשם 'בשורה התחתונה'.",
        items: {
          type: "object",
          properties: {
            title: { type: "string", description: "כותרת H2" },
            paragraphs: { type: "array", items: { type: "string" } },
            bullets: { type: "array", items: { type: "string" }, description: "אופציונלי: רשימת נקודות מעשיות (3–7 פריטים)" },
          },
          required: ["title", "paragraphs"],
        },
      },
      faq: {
        type: "array",
        items: {
          type: "object",
          properties: { question: { type: "string" }, answer: { type: "string" } },
          required: ["question", "answer"],
        },
      },
      relatedServiceSlugs: { type: "array", items: { type: "string", enum: serviceSlugs }, description: "2–3 שירותים רלוונטיים באמת" },
      relatedCitySlugs: { type: "array", items: { type: "string", enum: citySlugs }, description: "3 ערים" },
    },
    required: ["title", "slug", "description", "category", "intro", "sections", "faq", "relatedServiceSlugs", "relatedCitySlugs"],
  },
};

const REVIEW_TOOL = {
  name: "submit_review",
  description: "Submit the editorial review.",
  input_schema: {
    type: "object",
    properties: {
      score: { type: "integer", description: "ציון 1–10 לאיכות, תועלת לקורא ודיוק" },
      ruleViolations: { type: "array", items: { type: "string" }, description: "כל הפרה של כללי התוכן, כולל ציטוט קצר מהטקסט" },
      issues: { type: "array", items: { type: "string" }, description: "בעיות איכות אחרות ותיקון מוצע" },
    },
    required: ["score", "ruleViolations", "issues"],
  },
};

// ---------- Prompts ----------
function writerSystem() {
  const s = CONFIG.site;
  const a = CONFIG.article;
  return `אתה כותב תוכן בכיר שכותב מאמרי SEO בעברית עבור "${s.brand}" (${s.domain}).
השירות: ${s.service}
קהל היעד: ${s.audience}
טון: ${s.tone}

כללי תוכן מחייבים:
${RULES.map((r, i) => `${i + 1}. ${r}`).join("\n")}

מבנה:
- סה"כ ${a.minWords}–${a.maxWords} מילים (פתיחה + סעיפים).
- הפתיחה עונה מיד על השאלה של מי שחיפש את מילת המפתח, בלי הקדמות כלליות.
- 4–7 סעיפים עם תוכן מעשי: צעדים, דברים לשים לב אליהם, טעויות נפוצות. השתמש ב-bullets כשזה עוזר לקריאה.
- מילת המפתח מופיעה בכותרת, בפסקה הראשונה ובכותרת סעיף אחת, בצורה טבעית ולא דחוסה.
- הסעיף האחרון "בשורה התחתונה": סיכום קצר והזמנה עניינית להתייעץ איתנו (בלי טלפון).
- ${a.faqCount} שאלות ותשובות שאנשים באמת שואלים, 2–4 משפטים לתשובה, בלי לחזור על תוכן הסעיפים.
- שירותים זמינים לקישור: ${CONFIG.services.map((x) => `${x.slug} (${x.name})`).join(", ")}
- ערים: ${CONFIG.cities.map((x) => `${x.slug} (${x.name})`).join(", ")}`;
}

function writerUser(kw, existingTitles, feedback, previous) {
  let msg = `מילת מפתח ראשית: "${kw.keyword}"
זווית המאמר: ${kw.angle}
תאריך היום: ${today}

מאמרים שכבר קיימים באתר. אל תכתוב מאמר חופף או כותרת דומה:
${existingTitles.map((t) => "- " + t).join("\n") || "- (אין)"}`;
  if (feedback && previous) {
    msg += `

הגרסה הקודמת נפסלה בבקרת איכות. כתוב גרסה מתוקנת שפותרת את כל ההערות:
${feedback.map((f) => "- " + f).join("\n")}

הגרסה הקודמת:
${JSON.stringify(previous)}`;
  }
  return msg;
}

function reviewerSystem() {
  return `אתה עורך תוכן קפדן לאתר בתחום הסיעוד בישראל (תחום רגיש מבחינת גוגל – YMYL).
אתה בודק מאמר לפני פרסום אוטומטי, בלי שאדם יראה אותו לפני שהוא עולה.
כללי התוכן שהמאמר חייב לעמוד בהם:
${RULES.map((r, i) => `${i + 1}. ${r}`).join("\n")}

בדוק גם: האם המאמר עונה באמת על כוונת החיפוש, האם יש בו מידע שגוי, מסוכן או לא מדויק לגבי ישראל, האם העברית טבעית, והאם הוא מועיל יותר מתוכן גנרי.
כל הפרה של כלל נכנסת ל-ruleViolations. ציון 9–10 רק למאמר שאפשר לפרסם כמו שהוא.`;
}

// ---------- Local checks ----------
function allText(a) {
  return [a.title, a.description, ...a.intro, ...a.sections.flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets || [])]), ...a.faq.flatMap((f) => [f.question, f.answer])].join("\n");
}
function bodyWords(a) {
  return [...a.intro, ...a.sections.flatMap((s) => [s.title, ...s.paragraphs, ...(s.bullets || [])])].join(" ").split(/\s+/).filter(Boolean).length;
}

function localChecks(a, existingSlugs) {
  const p = [];
  const cfg = CONFIG.article;
  const wc = bodyWords(a);
  if (wc < cfg.minWords * 0.85) p.push(`המאמר קצר מדי (${wc} מילים, נדרש לפחות ${cfg.minWords})`);
  if (wc > cfg.maxWords * 1.3) p.push(`המאמר ארוך מדי (${wc} מילים)`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug) || a.slug.length > 70) p.push(`slug לא תקין: ${a.slug}`);
  if (existingSlugs.has(a.slug)) p.push(`slug כבר קיים: ${a.slug}`);
  if (!CONFIG.categories.includes(a.category)) p.push(`קטגוריה לא מוכרת: ${a.category}`);
  if (a.intro.length < 1 || a.sections.length < 4) p.push("מבנה חסר: צריך פתיחה ולפחות 4 סעיפים");
  if (a.faq.length < 3) p.push("חסרות שאלות ותשובות");
  const text = allText(a);
  const money = text.match(/\d[\d,.]*\s*(₪|ש"ח|ש״ח|שקל|NIS|%|אחוז)|(₪|ש"ח)\s*\d/g);
  if (money) p.push(`יש סכומים או אחוזים (אסור): ${[...new Set(money)].join(", ")}`);
  if (/\d{2,3}[-\s]?\d{3}[-\s]?\d{4}|https?:\/\/|www\.|wa\.me/.test(text)) p.push("יש טלפון או כתובת אתר בטקסט");
  if (/[#*`]|\]\(/.test(text)) p.push("יש סימני Markdown בטקסט; צריך טקסט רגיל בלבד");
  if (a.description.length > 170) p.push("תיאור המטא ארוך מדי");
  if (a.title.length > 80) p.push("הכותרת ארוכה מדי");
  return p;
}

function tokens(s) {
  return new Set(s.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1));
}
function similarity(a, b) {
  const A = tokens(a), B = tokens(b);
  const inter = [...A].filter((x) => B.has(x)).length;
  return inter / Math.max(1, Math.min(A.size, B.size));
}

// ---------- Main ----------
async function produce(kw, existingTitles, existingSlugs) {
  const { writer, reviewer } = CONFIG.models;
  let article = null, feedback = null;
  for (let round = 0; round <= CONFIG.qa.maxRewrites; round++) {
    log(`writing "${kw.keyword}" (round ${round + 1})`);
    article = await callTool({
      model: writer,
      system: writerSystem(),
      user: writerUser(kw, existingTitles, feedback, round > 0 ? article : null),
      tool: ARTICLE_TOOL,
    });
    article.slug = String(article.slug || "").toLowerCase().trim();
    article.intro = article.intro || [];
    article.sections = article.sections || [];
    article.faq = article.faq || [];

    const local = localChecks(article, existingSlugs);
    const dup = existingTitles.find((t) => similarity(t, article.title) >= 0.75);
    if (dup) local.push(`הכותרת דומה מדי למאמר קיים: "${dup}"`);

    const review = await callTool({
      model: reviewer,
      system: reviewerSystem(),
      user: `מילת מפתח: "${kw.keyword}"\nזווית: ${kw.angle}\n\nהמאמר:\n${JSON.stringify(article)}`,
      tool: REVIEW_TOOL,
      maxTokens: 3000,
    });
    log(`review score ${review.score}, violations ${review.ruleViolations.length}, local problems ${local.length}`);

    if (review.score >= CONFIG.qa.minScore && review.ruleViolations.length === 0 && local.length === 0) {
      return { article, review };
    }
    feedback = [...local, ...review.ruleViolations, ...review.issues];
    log("rejected:", feedback.join(" | "));
  }
  return { article: null, reasons: feedback };
}

function normalize(a, kw) {
  return {
    slug: a.slug,
    title: a.title.trim(),
    description: a.description.trim(),
    category: a.category,
    keyword: kw.keyword,
    publishedAt: today,
    intro: a.intro.map((x) => x.trim()).filter(Boolean),
    sections: a.sections.map((s, i) => ({
      id: `section-${i + 1}`,
      title: s.title.trim(),
      paragraphs: s.paragraphs.map((x) => x.trim()).filter(Boolean),
      ...(s.bullets && s.bullets.length ? { bullets: s.bullets.map((x) => x.trim()).filter(Boolean) } : {}),
    })),
    faq: a.faq.map((f) => ({ question: f.question.trim(), answer: f.answer.trim() })),
    relatedServiceSlugs: [...new Set(a.relatedServiceSlugs)].filter((s) => serviceSlugs.includes(s)).slice(0, 3),
    relatedCitySlugs: [...new Set(a.relatedCitySlugs)].filter((s) => citySlugs.includes(s)).slice(0, 3),
  };
}

async function main() {
  const keywords = JSON.parse(fs.readFileSync(KEYWORDS_PATH, "utf8"));
  const published = fs.existsSync(OUT_PATH) ? JSON.parse(fs.readFileSync(OUT_PATH, "utf8")) : [];

  if (!FORCE && published.some((p) => p.publishedAt === today)) {
    log(`already published today (${today}); nothing to do`);
    return;
  }

  const existingTitles = [...(CONFIG.existingTitles || []), ...published.map((p) => p.title)];
  const existingSlugs = new Set([...(CONFIG.existingSlugs || []), ...published.map((p) => p.slug)]);

  let attempts = 0;
  for (const kw of keywords) {
    if (kw.status !== "pending") continue;
    if (attempts >= CONFIG.qa.maxKeywordsPerRun) break;
    attempts++;

    const result = await produce(kw, existingTitles, existingSlugs);
    if (!result.article) {
      Object.assign(kw, { status: "rejected", date: today, reasons: (result.reasons || []).slice(0, 8) });
      log(`keyword "${kw.keyword}" rejected; trying next`);
      continue;
    }

    const entry = normalize(result.article, kw);
    Object.assign(kw, { status: "published", date: today, slug: entry.slug, score: result.review.score });
    const next = [entry, ...published];

    if (DRY_RUN) {
      log("DRY_RUN: would publish", entry.slug);
      console.log(JSON.stringify(entry, null, 2));
    } else {
      fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
      fs.writeFileSync(OUT_PATH, JSON.stringify(next, null, 2) + "\n");
      fs.writeFileSync(KEYWORDS_PATH, JSON.stringify(keywords, null, 2) + "\n");
      log("published", entry.slug);
    }
    return;
  }

  if (!DRY_RUN) fs.writeFileSync(KEYWORDS_PATH, JSON.stringify(keywords, null, 2) + "\n");
  const pending = keywords.filter((k) => k.status === "pending").length;
  log(pending ? "no article passed QA this run" : "keyword bank is empty – add keywords to keywords.json");
}

// ---------- Mock (testing only) ----------
function mockResponse(toolName) {
  if (toolName === "submit_review") return { score: 9, ruleViolations: [], issues: [] };
  const para = "זו פסקת בדיקה שנועדה לוודא שהצינור עובד מקצה לקצה ושהמאמר נשמר בפורמט הנכון ומוצג כראוי באתר. ".repeat(5);
  return {
    title: "מאמר בדיקה: מטפלת סיעודית ואיך בוחרים נכון",
    slug: `mock-test-article-${Date.now().toString(36)}`,
    description: "מאמר בדיקה של מערכת הפרסום האוטומטית. הוא נועד לוודא שהמבנה, הסכמה והעיצוב עובדים כראוי לפני שמפעילים את המערכת.",
    category: CONFIG.categories[0],
    intro: [para, para],
    sections: [1, 2, 3, 4, 5].map((i) => ({
      title: i === 5 ? "בשורה התחתונה" : `כותרת סעיף ${i}`,
      paragraphs: [para, para],
      ...(i === 2 ? { bullets: ["נקודה ראשונה", "נקודה שנייה", "נקודה שלישית"] } : {}),
    })),
    faq: [1, 2, 3, 4, 5].map((i) => ({ question: `שאלת בדיקה ${i}?`, answer: "תשובת בדיקה קצרה וברורה." })),
    relatedServiceSlugs: serviceSlugs.slice(0, 2),
    relatedCitySlugs: citySlugs.slice(0, 3),
  };
}

main().catch((e) => {
  console.error("[autoblog] FAILED:", e.message || e);
  process.exit(1);
});
