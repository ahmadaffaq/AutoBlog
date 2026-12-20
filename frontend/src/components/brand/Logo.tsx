import { cn } from "@/lib/utils"

/** AutoBlog wordmark: a folded-page mark + serif wordmark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-lagoon-600" />
      <path d="M10 9.5h8.5L23 14v8.5a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z" fill="#fff" />
      <path d="M18.5 9.5V13a1 1 0 0 0 1 1H23" fill="none" stroke="#93e8d7" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 17h8M12 20h5" stroke="#0a7d72" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ inverted = false, collapsed = false }: { inverted?: boolean; collapsed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      {!collapsed && (
        <span
          className={cn(
            "font-display text-[21px] font-semibold tracking-tight",
            inverted ? "text-white" : "text-ink-900 dark:text-ink-50"
          )}
        >
          AutoBlog
        </span>
      )}
    </span>
  )
}
