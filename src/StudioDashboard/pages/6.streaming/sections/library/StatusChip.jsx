/* Status Chip */
import { cn } from "@/utils/cn";

export default function StatusChip({ map, value }) {
  const entry = map[value] ?? { label: value, chip: "bg-white/5 text-text-muted border-white/10" };
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest", entry.chip)}>
      {entry.label}
    </span>
  );
}
