import entries from "@/data/testimonials.json" with { type: "json" };

export type Testimonial = {
  id: string;
  status: "approved";
  customerName: string;
  designation: string;
  companyName: string;
  image?: string;
  initials: string;
  text: string;
  customerPermission: boolean;
  permissionReference: string;
  approvedAt: string;
  rating?: number;
  ratingEvidence?: string;
  verifiedCustomer?: boolean;
  verificationEvidence?: string;
};
// Publish approved copy only. Keep consent/evidence references non-sensitive;
// actual permission records and the six blank drafts remain internal.
const testimonials: unknown[] = entries;
function hasText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
function isApprovedTestimonial(value: unknown): value is Testimonial {
  if (typeof value !== "object" || value === null) return false;
  const t = Object.fromEntries(Object.entries(value));
  return (
    t.status === "approved" &&
    t.customerPermission === true &&
    hasText(t.id) &&
    hasText(t.customerName) &&
    hasText(t.designation) &&
    hasText(t.companyName) &&
    hasText(t.initials) &&
    hasText(t.text) &&
    hasText(t.permissionReference) &&
    hasText(t.approvedAt) &&
    Number.isFinite(Date.parse(t.approvedAt)) &&
    (t.image === undefined || hasText(t.image)) &&
    (t.rating === undefined ||
      (typeof t.rating === "number" &&
        Number.isFinite(t.rating) &&
        t.rating >= 1 &&
        t.rating <= 5)) &&
    (t.ratingEvidence === undefined || hasText(t.ratingEvidence)) &&
    (t.verifiedCustomer === undefined ||
      typeof t.verifiedCustomer === "boolean") &&
    (t.verificationEvidence === undefined || hasText(t.verificationEvidence))
  );
}
export const approvedTestimonials = testimonials.filter(isApprovedTestimonial);
