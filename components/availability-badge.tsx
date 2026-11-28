import { getAvailability, type Availability } from "@/lib/availability";
import styles from "./availability-badge.module.css";

export function AvailabilityBadge({
  product,
  variation,
  inventory,
}: {
  product: string;
  variation?: string;
  inventory?: Availability;
}) {
  const availability = inventory ?? getAvailability(product, variation);
  if (!availability.known) return null;
  return (
    <span className={styles.badge} data-availability={availability.status}>
      <span aria-hidden="true" />
      {availability.label}
      {availability.orderable && availability.quantity !== null
        ? ` · ${availability.quantity} available`
        : ""}
    </span>
  );
}
