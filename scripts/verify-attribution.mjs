import assert from "node:assert/strict";
import {
  parseAttributionFromSearchParams,
  mergeAttribution,
  emptyAttribution,
  hasAnyAttributionValue,
  resolveAttributionFromRequest,
  flattenAttributionForWebhook,
} from "../app/lib/attribution.js";
import { LEAD_SOURCE } from "../app/lib/leadConfig.js";

const TEST_URL =
  "http://localhost:3000/?utm_source=google&utm_medium=cpc&campaign_id=123456&adgroup_id=789012&ad_id=345678&keyword=%D7%90%D7%97%D7%95%D7%AA%20%D7%A4%D7%A8%D7%98%D7%99%D7%AA&match_type=exact&target_id=abc123&network=g&device=m&gclid=test-gclid-123";

function buildGhlWebhookPayload(validatedLeadPayload) {
  const { attribution, ...leadFields } = validatedLeadPayload;
  const flatAttribution = attribution ? flattenAttributionForWebhook(attribution) : {};

  return {
    ...leadFields,
    source: LEAD_SOURCE,
    ...(hasAnyAttributionValue(attribution || {})
      ? { attribution: flatAttribution, ...flatAttribution }
      : {}),
  };
}

console.log("=== A. Full Google Ads URL ===");
const fullParams = new URL(TEST_URL).searchParams;
const captured = parseAttributionFromSearchParams(fullParams);
console.log(JSON.stringify(captured, null, 2));
assert(captured.keyword === "אחות פרטית", "keyword decode failed");
assert(captured.gclid === "test-gclid-123", "gclid failed");

console.log("\n=== B. gclid-only URL ===");
const gclidOnly = parseAttributionFromSearchParams(
  new URLSearchParams("utm_source=google&utm_medium=cpc&gclid=only-gclid-456"),
);
console.log(JSON.stringify(gclidOnly, null, 2));

console.log("\n=== C. Organic URL (no attribution) ===");
const organic = parseAttributionFromSearchParams(new URLSearchParams(""));
assert(!hasAnyAttributionValue(organic), "organic should be empty");

console.log("\n=== D. Internal navigation preserves stored attribution ===");
const stored = captured;
const internalNav = parseAttributionFromSearchParams(new URLSearchParams(""));
const afterNav = mergeAttribution(stored, internalNav);
assert(afterNav.keyword === "אחות פרטית", "navigation should preserve keyword");

console.log("\n=== E. New campaign overwrites supplied fields only ===");
const updated = mergeAttribution(stored, parseAttributionFromSearchParams(
  new URLSearchParams("campaign_id=999999&gclid=new-gclid"),
));
assert(updated.campaign_id === "999999", "campaign_id should update");
assert(updated.keyword === "אחות פרטית", "keyword should remain");
assert(updated.gclid === "new-gclid", "gclid should update");

console.log("\n=== F. Placeholder values rejected ===");
const placeholders = parseAttributionFromSearchParams(
  new URLSearchParams("campaign_id={campaignid}&keyword={keyword}&gclid={gclid}"),
);
assert(!hasAnyAttributionValue(placeholders), "placeholders must be ignored");

console.log("\n=== G. Outbound GHL webhook payload (mock lead, sanitized) ===");
const mockLead = {
  name: "Test User",
  phone: "0501234567",
  city: "תל אביב",
  serviceType: "בית",
  formType: "nurse-matching",
  attribution: captured,
  timestamp: "2026-08-18T12:00:00.000Z",
};

const cookieHeader = `siudit_ads_attr=${encodeURIComponent(JSON.stringify(captured))}`;
const resolved = resolveAttributionFromRequest({ attribution: captured }, cookieHeader);
mockLead.attribution = resolved;

const ghlPayload = buildGhlWebhookPayload(mockLead);
console.log(JSON.stringify(ghlPayload, null, 2));

assert(ghlPayload.keyword === "אחות פרטית", "GHL payload missing keyword");
assert(ghlPayload.campaign_id === "123456", "GHL payload missing campaign_id");
assert(ghlPayload.adgroup_id === "789012", "GHL payload missing adgroup_id");
assert(ghlPayload.ad_id === "345678", "GHL payload missing ad_id");
assert(ghlPayload.match_type === "exact", "GHL payload missing match_type");
assert(ghlPayload.target_id === "abc123", "GHL payload missing target_id");
assert(ghlPayload.network === "g", "GHL payload missing network");
assert(ghlPayload.device === "m", "GHL payload missing device");
assert(ghlPayload.gclid === "test-gclid-123", "GHL payload missing gclid");
assert(ghlPayload.attribution?.keyword === "אחות פרטית", "nested attribution missing keyword");

const braids = parseAttributionFromSearchParams(new URLSearchParams("gbraid=braid-fixture&wbraid=wbraid-fixture"));
assert.deepEqual(flattenAttributionForWebhook(braids), { gbraid: "braid-fixture", wbraid: "wbraid-fixture" });
const cookieBraids = resolveAttributionFromRequest({}, "siudit_ads_attr=" + encodeURIComponent(JSON.stringify(braids)));
assert.equal(cookieBraids.gbraid, "braid-fixture");
assert.equal(cookieBraids.wbraid, "wbraid-fixture");
assert(!hasAnyAttributionValue(parseAttributionFromSearchParams(new URLSearchParams("gbraid={gbraid}&wbraid={wbraid}"))));
console.log("\nALL ATTRIBUTION TESTS PASSED");
