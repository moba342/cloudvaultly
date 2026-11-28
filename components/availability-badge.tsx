import { getAvailability } from "@/lib/availability";
import styles from "./availability-badge.module.css";

export function AvailabilityBadge({
  product,
  variation,
}: {
  product: string;
  variation?: string;
}) {
  const availability = getAvailability(product, variation);
  if (!availability.known) return null;
  return (
    <span className={styles.badge} data-availability={availability.status}>
      <span aria-hidden="true" />
      {availability.label}
    </span>
  );
}
