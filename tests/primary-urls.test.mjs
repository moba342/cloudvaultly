import test from "node:test";
import assert from "node:assert/strict";
import { auditPrimaryURLs } from "../scripts/audit-primary-urls.mjs";
import {
  canonicalPath,
  productPath,
  providerPath,
  productId,
  providerId,
} from "../lib/routes.mjs";
test("URL presentation is independent of catalog identity and preserves query strings/fragments", () => {
  assert.equal(
    canonicalPath("/catalog/?category=aws#marketplace"),
    "/cloud-service-pricing/?category=aws#marketplace",
  );
  assert.equal(
    productPath("aws-vcpu-accounts"),
    "/products/buy-aws-ec2-setup/",
  );
  assert.equal(productId("buy-aws-ec2-setup"), "aws-vcpu-accounts");
  assert.equal(providerId("buy-aws-cloud-services"), "aws");
  assert.equal(providerPath("aws"), "/providers/buy-aws-cloud-services/");
  assert.equal(
    canonicalPath("/assets/products/aws-vcpu-accounts.webp"),
    "/assets/products/aws-vcpu-accounts.webp",
  );
});
test("canonical exports, variation IDs, links, fragments and one-hop redirects are consistent", async () => {
  const report = await auditPrimaryURLs();
  assert.deepEqual(report.errors, []);
  assert.equal(report.summary.canonicalPages, 41);
  assert.equal(report.summary.products, 20);
  assert.equal(report.summary.permanentRedirects, 41);
  assert.equal(report.summary.unpublishedRedirectsNotActivated, 19);
});
