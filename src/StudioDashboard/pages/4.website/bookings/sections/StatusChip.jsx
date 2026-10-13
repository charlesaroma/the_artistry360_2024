/* Booking Status Chip */
import { cn } from "@/utils/cn";
import { statusOf } from "./bookingStatus";

export default function StatusChip({ status, className }) {
  const s = statusOf(status);
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-widest", s.chip, className)}>
      {s.label}
    </span>
  );
}
