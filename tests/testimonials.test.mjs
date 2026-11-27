import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("customer proof publishes only approved, permission-backed customer copy", () => {
  const drafts = JSON.parse(
    readFileSync("data/internal/testimonial-drafts.json", "utf8"),
  );
  assert.deepEqual(
    drafts.map((d) => d.profile),
    [
      "AI Developer",
      "SaaS Founder",
      "Cloud Engineer",
      "Agency Owner",
      "Software Developer",
      "IT Consultant",
    ],
  );
  for (const draft of drafts) assert.equal(draft.status, "draft");
  const approved = JSON.parse(readFileSync("data/testimonials.json", "utf8"));
  for (const entry of approved) {
    assert.equal(entry.status, "approved");
    assert.equal(entry.customerPermission, true);
    for (const key of [
      "id",
      "customerName",
      "designation",
      "companyName",
      "initials",
      "text",
      "permissionReference",
    ])
      assert.ok(typeof entry[key] === "string" && entry[key].trim());
    assert.ok(Number.isFinite(Date.parse(entry.approvedAt)));
    if (entry.rating !== undefined) {
      assert.ok(entry.rating >= 1 && entry.rating <= 5);
      assert.ok(entry.ratingEvidence);
    }
    if (entry.verifiedCustomer) assert.ok(entry.verificationEvidence);
  }
  const html = readFileSync("out/index.html", "utf8");
  assert.ok(html.includes("Trusted by Builders &amp; Innovators"));
  assert.ok(!html.includes("testimonial-drafts.json"));
  if (!approved.length) {
    assert.ok(!html.includes("Verified customer"));
    assert.ok(!html.includes("<blockquote"));
  }
});
