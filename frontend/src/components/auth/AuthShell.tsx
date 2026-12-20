import { Link } from "react-router-dom"
import type { ReactNode } from "react"
import { Logo } from "@/components/brand/Logo"

/** Split-screen layout shared by the login and signup pages. */
export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] bg-background">
      {/* Editorial side panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-ink-900 p-12 text-ink-100">
        <div className="absolute inset-0 opacity-[0.07] paper-grain invert" aria-hidden />
        <div
          className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-lagoon-500/25 blur-3xl"
          aria-hidden
        />
        <div className="absolute -bottom-48 -left-24 h-[420px] w-[420px] rounded-full bg-coral-500/15 blur-3xl" aria-hidden />

        <Link to="/" className="relative">
          <Logo inverted />
        </Link>

        <div className="relative max-w-md">
          <p className="eyebrow !text-lagoon-300">The automated newsroom</p>
          <blockquote className="mt-5 font-display text-[34px] leading-[1.15] tracking-tight text-white">
            “Plan a month of articles on Monday. Watch them publish themselves, on time, with SEO already done.”
          </blockquote>

          <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
            {[
              ["Write", "AI drafts in your tone"],
              ["Optimise", "Titles, meta & schema"],
              ["Publish", "On your schedule"],
            ].map(([term, desc]) => (
              <div key={term}>
                <dt className="text-sm font-semibold text-white">{term}</dt>
                <dd className="mt-1 text-[13px] leading-snug text-ink-300">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="relative text-xs text-ink-400">© {new Date().getFullYear()} AutoBlog</p>
      </aside>

      {/* Form side */}
      <main className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[400px] animate-fade-up">
          <Link to="/" className="mb-10 inline-block lg:hidden">
            <Logo />
          </Link>
          <h1 className="text-[32px] font-semibold leading-tight text-ink-900 dark:text-ink-50">{title}</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-center text-sm text-muted-foreground">{footer}</div>
        </div>
      </main>
    </div>
  )
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="mt-1.5 text-[13px] text-red-600 dark:text-red-400">
      {message}
    </p>
  )
}

export function FormAlert({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      {message}
    </div>
  )
}
