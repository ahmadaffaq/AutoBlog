import { cn } from "@/lib/utils"

const styles: Record<string, { label: string; className: string; dot: string }> = {
  DRAFT: { label: "Draft", className: "bg-ink-100 text-ink-700 dark:bg-ink-850 dark:text-ink-200", dot: "bg-ink-400" },
  SCHEDULED: {
    label: "Scheduled",
    className: "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
    dot: "bg-amber-500",
  },
  PUBLISHING: {
    label: "Publishing",
    className: "bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200",
    dot: "bg-sky-500 animate-pulse",
  },
  PUBLISHED: {
    label: "Published",
    className: "bg-lagoon-50 text-lagoon-800 dark:bg-lagoon-950/60 dark:text-lagoon-200",
    dot: "bg-lagoon-500",
  },
  FAILED: { label: "Failed", className: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300", dot: "bg-red-500" },
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const s = styles[status] ?? styles.DRAFT
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        s.className,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  )
}
