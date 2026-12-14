import { NURSE_LICENSE_TEXT, PRICE_TEXT } from "../lib/croConstants";
import autoArticles from "../../content/auto-articles/index.json";

/** @typedef {{ slug: string, title: string, kw: string[] }} BlogTopic */

const TOPICS = [
  { slug: "when-to-hire-private-nurse", title: "מתי צריך אחות פרטית? המדריך המלא למשפחות", kw: ["אחות פרטית", "מתי צריך", "מצב רפואי"] },
  { slug: "post-surgery-nurse-at-home", title: "אחות לאחר ניתוח בבית: מה לצפות בשבוע הראשון", kw: ["אחרי ניתוח", "אחות פרטית", "החלמה"] },
  { slug: "private-nurse-cost-israel", title: "כמה עולה אחות פרטית בישראל? גורמי מחיר והחזרים", kw: ["עלות", "מחיר", "החזר ביטוח"] },
  { slug: "night-nurse-guide", title: "אחות פרטית ללילה: מתי זה הכרחי ואיך זה נראה בפועל", kw: ["אחות לילה", "השגחה", "שינה"] },
  { slug: "home-medical-supervision-guide", title: "השגחה רפואית בבית — מעבר לביקור אצל רופא המשפחה", kw: ["השגחה", "מעקב", "כרוני"] },
  { slug: "elderly-care-at-home", title: "טיפול בקשישים בבית: בטיחות, כבוד ושגרה בריאה", kw: ["קשישים", "סיעוד", "בית"] },
  { slug: "recovery-after-surgery-home", title: "התאוששות אחרי ניתוח בבית: צעד אחר צעד", kw: ["התאוששות", "ניתוח", "בית"] },
  { slug: "cancer-patient-private-nurse", title: "אחות פרטית לחולי סרטן: ליווי בטיפולים ובימים הקשים", kw: ["סרטן", "אונקולוגיה", "ליווי"] },
  { slug: "nursing-long-term-patient", title: "אחות לחולה סיעודי לאורך זמן: איך לבנות תוכנית יציבה", kw: ["סיעודי", "ארוך טווח", "משפחה"] },
  { slug: "home-care-vs-hospital", title: "טיפול רפואי בבית מול אשפוז — מתי בית חולים ומתי בית?", kw: ["בית חולים", "בית", "אשפוז"] },
  { slug: "private-nurse-hourly-vs-full", title: "אחות פרטית לפי שעה מול ליווי מלא — איך בוחרים נכון", kw: ["לפי שעה", "משמרת", "עלות"] },
  { slug: "hospital-private-nurse-guide", title: "אחות פרטית בבית חולים: זכויות, תפקיד והתאמה למשפחה", kw: ["בית חולים", "אשפוז", "ליווי"] },
  { slug: "wound-care-at-home", title: "טיפול בפצעים ותפרים בבית: מתי להזעיק מיד", kw: ["פצע", "תפרים", "זיהום"] },
  { slug: "iv-antibiotics-home", title: "אנטיביוטיקה דרך הוריד בבית — בטיחות ותיאום עם הרופא", kw: ["IV", "עירוי", "אנטיביוטיקה"] },
  { slug: "dementia-family-guide", title: "אחות פרטית לדמנציה: כלים למשפחה ולמטופל", kw: ["דמנציה", "אלצהיימר", "משפחה"] },
  { slug: "palliative-home-intro", title: "סיעוד פליאטיבי בבית: הבטחת איכות חיים בשלבים מתקדמים", kw: ["פליאטיבי", "יכולת חיים", "כאב"] },
  { slug: "stroke-recovery-home", title: "שיקום אחרי אירוע מוחי בבית — תפקיד האחות המוסמכת", kw: ["שבץ", "שיקום", "מוחי"] },
  { slug: "pediatric-nurse-home", title: "אחות לילד בבית אחרי אשפוז: מה ההורים צריכים לדעת", kw: ["ילדים", "אשפוז", "הורים"] },
  { slug: "medication-management-home", title: "ניהול תרופות בבית: טעויות נפוצות ואיך מונעים אותן", kw: ["תרופות", "בטיחות", "מעקב"] },
  { slug: "fall-prevention-elderly", title: "מניעת נפילות בבית — מדריך פרקטי לקשישים", kw: ["נפילות", "קשיש", "בטיחות"] },
  { slug: "postpartum-nurse", title: "אחות אחרי לידה בבית: התאוששות, תינוק והדרכת הורים", kw: ["לידה", "אחרי לידה", "הדרכה"] },
  { slug: "chronic-conditions-nurse", title: "אחות פרטית במחלות כרוניות: סוכרת, לב ודרכי נשימה", kw: ["כרוני", "סוכרת", "לב"] },
  { slug: "nutrition-hydration-elderly", title: "תזונה והידרציה בקשישים — למה האחות מקפידה על הפרטים הקטנים", kw: ["תזונה", "שתייה", "קשיש"] },
  { slug: "choosing-nurse-agency", title: "איך לבחור חברת אחיות פרטיות שמייצרת אמון אמיתי", kw: ["אמון", "רישיון", "בטיחות"] },
  { slug: "insurance-reimbursement-nurse", title: "ביטוח והחזרים לשירות אחות פרטית — מה לבדוק לפני שמתחילים", kw: ["ביטוח", "החזר", "מסמכים"] },
  { slug: "mobile-nurse-tel-aviv-area", title: "אחות פרטית במרכז הארץ: דינמיקה עירונית וזמני הגעה", kw: ["תל אביב", "מרכז", "זמינות"] },
  { slug: "jerusalem-cultural-sensitivity", title: "אחות פרטית בירושלים: רגישות תרבותית ושירות לכל המגזרים", kw: ["ירושלים", "רגישות", "מגזר"] },
  { slug: "north-israel-nurse", title: "אחות פרטית בצפון: רמב\"ם, פריפריה וטיפול בקהילות מגוונות", kw: ["חיפה", "צפון", "קהילה"] },
  { slug: "south-negev-nurse", title: "אחות פרטית בדרום ובנגב: מרחקים, סורוקה ושירות מהיר", kw: ["דרום", "נגב", "סורוקה"] },
  { slug: "faq-private-nurse-myths", title: "מיתוסים על אחות פרטית — מה נכון ומה להתייחס אליו בחשדנות", kw: ["אמת", "שמועות", "מקצוע"] },
];

function paragraphsForTopic(t, idx) {
  const [a, b, c] = t.kw;
  const cityRefs = [
    "בתל אביב, בירושלים, בחיפה, בבאר שבע ובכל יישוב בישראל",
    "בערים הגדולות ובפריפריה",
    "מצפון לדרום",
  ];
  const p1 =
    `${t.title.split("—")[0].split(":")[0].trim()} הוא נושא שמעסיק משפחות רבות. ` +
    `כאשר מחפשים ${a} ו-${b}, חשוב להבין שהאחות המוסמכת אינה \"עוזרת כללית\" — ${NURSE_LICENSE_TEXT} האחות פועלת לפי הוראות רופא ומתעדת מהלכים קליניים. ` +
    `ההקשר המקומי בישראל — לרבות זמינות בתי חולים, עומסים במיון וצורך בהמשכיות טיפול בבית — הופך את השירות לרלוונטי במיוחד ${cityRefs[idx % 3]}.`;

  const p2 =
    `במאמר זה נפרק את הנושא לשכבות: מה בפועל נכלל בשירות, איך נבנית תוכנית מעקב, איך משלבים את המשפחה בלי יצירת עומס, ואיך מתמודדים עם שאלות עלות והחזרי ביטוח. ` +
    `נעגון את הדיון במילות מפתח כמו \"${c}\" כדי להתאים לחיפושים אורגניים כמו אחות פרטית, אחות לבית, אחות לבית חולים ואחות סיעודית — תוך שמירה על דיוק רפואי ולא הסתמכות על עצות גורפת שאינן מותאמות אישית.`;

  const p3 =
    `שלב מוקדם בדרך הוא מיפוי צרכים: האם מדובר בהחלמה אחרי ניתוח, במצב כרוני יציב, באשפוז ממושך עם שחרור צפוי, או בהשגחת לילה בלבד? ` +
    `כל תשובה מובילה להיקף שעות אחר, לפרופיל אחות אחר (למשל ניסיון ב-ICU, בגריאטריה, בילדים או באונקולוגיה), ולתיאום ציפיות עם הרופא המטפל. ` +
    `זהו גם הרגע לקבוע איך נראית דרך הדיווח חזרה לרופא — מייל, טלפון, או סיכום כתוב לאחר כל משמרת — כדי שלא יאבד מידע קריטי בין בית החולים לבית.`;

  const p4 =
    `בשלב הביצוע, האחות ממלאת תפקיד משולב: קליני ואנושי. מצד אחד — מדידות, תרופות, תחבושות, תיעוד; מצד שני — קשב, הרגעה, תרגום רפואי למשפחה, ולעיתים מתווך תרבותי כשיש פערי שפה. ` +
    `השילוב הזה מפחית קריאות חוזרות למיון, משפר את היציבות התרופתית, ומאפשר למשפחה שקט יחסי. ` +
    `במקרים רגישים — אונקולוגיה, פליאטיבי או סיעוד כבד — האחות מסייעת גם בקבלת החלטות מוסריות, בלי להחליף את המשפחה או את הרופא.`;

  const p5 =
    `מימון: בישראל קיימים מסלולים שונים שעשויים לכלול החזר חלקי או מלא — ביטוח בריאות פרטי, ביטוח סיעודי, כיסוי מעסיק, או מימון חיצוני. ` +
    `אנו ממליצים לאסוף מראש מסמכים מבית חולים, רשימת תרופות, אישורי MRI/CT רלוונטיים, וטופס פנייה מהרופא — כי ככל שהתיק מסודר יותר, קל יותר לתמוך בבקשות החזר.`;

  const p6 =
    `לסיכום: שירות של אחות פרטית הוא ניהול סיכונים ואיכות חיים יחד. ` +
    `הוא מתחיל בשאלה ברורה \"מה הצורך הרפואי עכשיו?\" וממשיך בהתאמה של אדם ותוכנית. ` +
    `אם אתם מחפשים את הצעד הבא, עיינו גם בדפי השירותים שלנו ובמדריכים נוספים בבלוג — כולל קישורים לערים ולשאלות נפוצות — כדי לבנות תמונה מלאה לפני התקשרות.`;

  return [p1, p2, p3, p4, p5, p6];
}

function faqForTopic(t) {
  return [
    { q: `איך יודעים אם המאמר הזה רלוונטי למצב שלנו?`, a: `המאמר עוסק בנושא ${t.kw.join(", ")}. אם אתם מזדהים עם התסמינים או השלב המתוארים — מומלץ לשוחח עם רופא מטפל ולשקול שירות אחות פרטית בנוסף לטיפול השגרתי.` },
    { q: `האם ניתן לשלב ביקור אחות עם טיפולי קופה?`, a: `בהרבה מקרים כן. האחות אינה מחליפה מוקדי טיפול, אך משלימה מעקב בין ביקורים, מונעת טעויות תרופתיות ומזהה סיבוכים מוקדם.` },
    { q: `כמה זמן מומלץ לקרוא לפני שמתקשרים?`, a: `מספיק 5–10 דקות כדי להבין את עקרונות השירות. קריאה מעמיקה תסייע לכם להגדיר שאלות מדויקות בשיחת הייעוץ.` },
  ];
}

export function buildAllBlogPosts() {
  const baseDate = new Date("2024-09-01");
  return TOPICS.map((t, i) => {
    const published = new Date(baseDate);
    published.setDate(published.getDate() + i * 11);
    const slug = t.slug;
    const metaTitle = `${t.title} | מדריך סיעודית`;
    const metaDescription = `מדריך מלא: ${t.kw.join(", ")}. תוכן מקצועי לאחות פרטית, אחות לבית ואחות לבית חולים. שירות בכל הארץ 24/7.`;
    const sections = [
      { h2: "הרקע והצורך", paragraphs: paragraphsForTopic(t, i).slice(0, 2) },
      { h2: "איך נבנית תוכנית טיפול בפועל", paragraphs: paragraphsForTopic(t, i).slice(2, 4) },
      { h2: "מימון, ביטוח והמשך דרך", paragraphs: paragraphsForTopic(t, i).slice(4, 6) },
      { h2: "סיכום ושאלות נפוצות", paragraphs: [`להלן תשובות קצרות לשאלות נפוצות על הנושא. לייעוץ ממוקד למקרה שלכם השאירו פרטים באתר או צרו בוואטסאפ — נחזור תוך דקות.`] },
    ];
    let intro = paragraphsForTopic(t, i)[0];
    let faq = faqForTopic(t);
    if (slug === "private-nurse-cost-israel") {
      intro = `${PRICE_TEXT}\n\n${intro}`;
      sections[0].paragraphs = [PRICE_TEXT, ...sections[0].paragraphs];
      const restFaq = faq.filter((f) => !/מחיר|עולה|עלות/.test(f.q));
      faq = [{ q: "כמה עולה אחות פרטית בישראל?", a: PRICE_TEXT }, ...restFaq];
    }

    return {
      slug,
      title: t.title,
      metaTitle,
      metaDescription,
      published: published.toISOString().slice(0, 10),
      updated: "2026-05-01",
      readMinutes: 10 + (i % 5),
      intro,
      sections,
      faq,
      relatedServiceSlugs: ["private-nurse-home", "private-nurse-hospital", "post-surgery-nurse", "elderly-care-nurse"].slice(
        0,
        3 + (i % 2),
      ),
      relatedCitySlugs: ["tel-aviv", "jerusalem", "haifa", "beer-sheva", "netanya"],
    };
  });
}

/**
 * Articles published automatically by scripts/autoblog (one per day).
 * Stored in content/auto-articles/index.json, newest first.
 */
export function buildAutoBlogPosts() {
  const manualSlugs = new Set(TOPICS.map((t) => t.slug));
  return autoArticles
    .filter((a) => a && a.slug && !manualSlugs.has(a.slug))
    .map((a) => {
      const [firstIntro = "", ...moreIntro] = a.intro || [];
      const sections = (a.sections || []).map((sec) => ({
        h2: sec.title,
        paragraphs: sec.paragraphs || [],
        ...(sec.bullets?.length ? { bullets: sec.bullets } : {}),
      }));
      if (moreIntro.length && sections.length) {
        sections[0] = { ...sections[0], paragraphs: [...moreIntro, ...sections[0].paragraphs] };
      }
      const words = [firstIntro, ...moreIntro, ...sections.flatMap((x) => [x.h2, ...x.paragraphs, ...(x.bullets || [])])]
        .join(" ")
        .split(/\s+/)
        .filter(Boolean).length;
      return {
        slug: a.slug,
        title: a.title,
        metaTitle: `${a.title} | סיעודית`,
        metaDescription: a.description,
        published: a.publishedAt,
        updated: a.publishedAt,
        readMinutes: Math.max(3, Math.ceil(words / 200)),
        intro: firstIntro,
        sections,
        faq: (a.faq || []).map((f) => ({ q: f.question, a: f.answer })),
        relatedServiceSlugs: a.relatedServiceSlugs || [],
        relatedCitySlugs: a.relatedCitySlugs || [],
        auto: true,
      };
    });
}

export const blogPosts = [...buildAutoBlogPosts(), ...buildAllBlogPosts()];

export function postBySlug(slug) {
  return blogPosts.find((p) => p.slug === slug);
}

export function relatedPostsForSlug(slug, n = 3) {
  const ix = blogPosts.findIndex((p) => p.slug === slug);
  if (ix < 0) return blogPosts.slice(0, n);
  const out = [];
  for (let j = 1; j <= blogPosts.length && out.length < n; j++) {
    out.push(blogPosts[(ix + j) % blogPosts.length]);
  }
  return out;
}

/** @param {string} citySlug */
export function relatedPostsForCity(citySlug) {
  const mod = [...citySlug].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  if (!blogPosts.length) return [];
  const start = mod % blogPosts.length;
  const out = [];
  for (let k = 0; k < 3; k++) {
    out.push(blogPosts[(start + k) % blogPosts.length]);
  }
  return out;
}
