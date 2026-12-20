import { Link } from "react-router-dom"
import { useState } from "react"
import {
  ArrowRight,
  CalendarClock,
  Check,
  ChevronDown,
  FileSearch,
  Globe,
  Menu,
  PenLine,
  Share2,
  Sparkles,
  Workflow,
  X,
} from "lucide-react"
import { Logo } from "@/components/brand/Logo"
import { Button } from "@/components/ui/button"
import ThemeToggle from "@/components/ui/ThemeToggle"
import { cn } from "@/lib/utils"

function Header() {
  const [open, setOpen] = useState(false)
  const links = [
    ["How it works", "#how"],
    ["Features", "#features"],
    ["Pricing", "#pricing"],
    ["FAQ", "#faq"],
  ]
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" aria-label="AutoBlog home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} className="text-sm text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">
              {label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Button asChild variant="ghost">
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild variant="ink">
            <Link to="/signup">Start free</Link>
          </Button>
        </div>
        <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="container flex flex-col gap-1 py-4">
            {links.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm hover:bg-muted">
                {label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button asChild variant="outline">
                <Link to="/login">Sign in</Link>
              </Button>
              <Button asChild variant="ink">
                <Link to="/signup">Start free</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

/** Illustrative product preview built from UI, not a screenshot. */
function HeroPreview() {
  const week = [
    { day: "Mon", title: "10 AI tools every small business should try", status: "Published", tone: "lagoon" },
    { day: "Wed", title: "Local SEO checklist for 2027", status: "Scheduled · 9:00", tone: "amber" },
    { day: "Fri", title: "How to write meta descriptions that get clicks", status: "Drafting…", tone: "ink" },
  ] as const
  return (
    <div className="relative mx-auto w-full max-w-[540px] sm:pb-24">
      <div className="absolute -inset-8 -z-10 rounded-[40px] bg-gradient-to-br from-lagoon-200/60 via-transparent to-coral-200/50 blur-2xl dark:from-lagoon-900/40 dark:to-coral-900/30" />
      <div className="surface overflow-hidden shadow-lift">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-lagoon-600" />
            <span className="text-sm font-semibold">This week · My Tech Blog</span>
          </div>
          <span className="rounded-full bg-lagoon-50 px-2.5 py-1 text-[11px] font-semibold text-lagoon-700 dark:bg-lagoon-950 dark:text-lagoon-300">
            Autopilot on
          </span>
        </div>
        <ul className="divide-y divide-border">
          {week.map((item) => (
            <li key={item.day} className="flex items-center gap-4 px-5 py-4">
              <span className="w-10 font-display text-lg font-semibold text-ink-400">{item.day}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p
                  className={cn(
                    "mt-0.5 text-xs font-medium",
                    item.tone === "lagoon" && "text-lagoon-700 dark:text-lagoon-300",
                    item.tone === "amber" && "text-amber-700 dark:text-amber-300",
                    item.tone === "ink" && "text-muted-foreground"
                  )}
                >
                  {item.status}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="surface absolute bottom-0 -left-6 hidden w-64 p-4 shadow-lift sm:block">
        <p className="eyebrow">SEO check</p>
        <div className="mt-3 space-y-2 text-[13px]">
          {["Focus keyword in title", "Meta description · 154 chars", "Article schema added"].map((t) => (
            <div key={t} className="flex items-center gap-2">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-lagoon-600 text-white">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </span>
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const steps = [
  {
    icon: Globe,
    title: "Connect your site",
    body: "Add your WordPress URL and an Application Password. Credentials are encrypted at rest.",
  },
  {
    icon: Sparkles,
    title: "Plan your topics",
    body: "Describe your niche and AutoBlog drafts a content calendar — titles, keywords, categories and tags.",
  },
  {
    icon: CalendarClock,
    title: "Let it publish",
    body: "Pick days and a time. Each post is written, optimised and published on schedule — even while you sleep.",
  },
]

const features = [
  { icon: PenLine, title: "Long-form AI writing", body: "Articles that hit your target length and tone, with headings, lists and a clear structure." },
  { icon: FileSearch, title: "SEO built in", body: "SEO title, meta description, slug, focus keyword, readability score and JSON-LD schema — automatically." },
  { icon: Workflow, title: "Scheduling that just works", body: "Weekly plans or custom cron schedules, in your own timezone. Pause or run any workflow instantly." },
  { icon: Share2, title: "Share to social", body: "Push new posts to Facebook, Instagram, LinkedIn, X, Threads and YouTube from one place." },
  { icon: Globe, title: "Multiple sites", body: "Manage several WordPress blogs from a single dashboard, each with its own plan and voice." },
  { icon: Sparkles, title: "Bring your own AI key", body: "Use the built-in model or plug in your own Groq key to control cost and limits." },
]

const plans = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    blurb: "Try AutoBlog on one site.",
    features: ["5 AI posts per month", "1 connected site", "SEO metadata & schema", "Manual publishing"],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    blurb: "For creators who publish every week.",
    features: ["Unlimited posts", "10 connected sites", "Automated workflows", "Social sharing", "Priority support"],
    cta: "Start with Pro",
    featured: true,
  },
  {
    name: "Agency",
    price: "$99",
    period: "/month",
    blurb: "For teams running many client blogs.",
    features: ["Everything in Pro", "Unlimited sites", "Per-client workflows", "Dedicated support"],
    cta: "Talk to us",
    featured: false,
  },
]

const faqs = [
  {
    q: "Which platforms can AutoBlog publish to?",
    a: "WordPress (self-hosted or WordPress.com Business) via the official REST API and an Application Password. More platforms are on the roadmap.",
  },
  {
    q: "Do I have to review every post?",
    a: "No. You can let workflows publish automatically, or generate drafts and review them in the editor before publishing — your choice per post.",
  },
  {
    q: "Is my site login safe?",
    a: "We never ask for your main WordPress password. Application Passwords can be revoked any time, and every credential is encrypted with AES-256-GCM.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Plans are month-to-month and your content stays on your own site.",
  },
]

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-border rounded-2xl border border-border bg-card">
      {faqs.map((f, i) => (
        <div key={f.q}>
          <button
            className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left"
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
          >
            <span className="font-medium">{f.q}</span>
            <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open === i && "rotate-180")} />
          </button>
          {open === i && <p className="-mt-1 px-6 pb-5 text-[15px] leading-relaxed text-muted-foreground">{f.a}</p>}
        </div>
      ))}
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 paper-grain opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
        <div className="container relative grid items-center gap-16 pb-24 pt-16 lg:grid-cols-[1.1fr_1fr] lg:pb-32 lg:pt-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[13px] text-ink-600 shadow-soft dark:text-ink-300">
              <span className="h-1.5 w-1.5 rounded-full bg-lagoon-500" />
              AI writer + scheduler for WordPress
            </span>
            <h1 className="mt-6 text-[44px] font-semibold leading-[1.04] text-ink-900 sm:text-6xl lg:text-[68px] dark:text-white">
              Your blog, <em className="font-display italic text-lagoon-700 dark:text-lagoon-300">written</em> and published on autopilot.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600 dark:text-ink-300">
              AutoBlog plans topics, writes SEO-ready articles in your voice and publishes them to WordPress on
              schedule — so your site keeps growing while you get on with the work only you can do.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link to="/signup">
                  Start free — no card needed <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#how">See how it works</a>
              </Button>
            </div>
            <p className="mt-5 text-[13px] text-muted-foreground">Free plan includes 5 posts a month on one site.</p>
          </div>
          <HeroPreview />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-border bg-card py-24">
        <div className="container">
          <div className="max-w-2xl">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">From blank calendar to published posts in three steps.</h2>
          </div>
          <ol className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="font-display text-6xl font-semibold text-ink-200 dark:text-ink-800">0{i + 1}</span>
                <div className="mt-4 flex items-center gap-2.5">
                  <s.icon className="h-5 w-5 text-lagoon-600" />
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                </div>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Features</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Everything a content team does — minus the busywork.</h2>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="bg-card p-7 transition-colors hover:bg-ink-50 dark:hover:bg-ink-850">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lagoon-50 text-lagoon-700 dark:bg-lagoon-950 dark:text-lagoon-300">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-semibold">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-border bg-ink-100/60 py-24 dark:bg-ink-900/60">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Pricing</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Simple plans that grow with you.</h2>
          </div>
          <div className="mx-auto mt-14 grid max-w-5xl gap-6 lg:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={cn(
                  "relative flex flex-col rounded-2xl border p-8",
                  p.featured ? "border-ink-900 bg-ink-900 text-ink-100 shadow-lift dark:border-lagoon-700 dark:bg-ink-950" : "border-border bg-card"
                )}
              >
                {p.featured && (
                  <span className="absolute -top-3 left-8 rounded-full bg-coral-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                    Most popular
                  </span>
                )}
                <h3 className={cn("text-lg font-semibold", p.featured && "text-white")}>{p.name}</h3>
                <p className={cn("mt-1 text-sm", p.featured ? "text-ink-300" : "text-muted-foreground")}>{p.blurb}</p>
                <p className="mt-6 flex items-baseline gap-1">
                  <span className={cn("font-display text-5xl font-semibold", p.featured && "text-white")}>{p.price}</span>
                  <span className={cn("text-sm", p.featured ? "text-ink-300" : "text-muted-foreground")}>{p.period}</span>
                </p>
                <ul className="mt-8 flex-1 space-y-3 text-[15px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-3">
                      <Check className={cn("mt-0.5 h-4 w-4 shrink-0", p.featured ? "text-lagoon-300" : "text-lagoon-600")} strokeWidth={2.5} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-8 w-full" variant={p.featured ? "default" : "outline"} size="lg">
                  <Link to="/signup">{p.cta}</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24">
        <div className="container grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Questions, answered.</h2>
            <p className="mt-4 max-w-sm text-muted-foreground">
              Still unsure? Start on the free plan — it takes about two minutes to connect your first site.
            </p>
          </div>
          <Faq />
        </div>
      </section>

      {/* CTA */}
      <section className="container pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-ink-900 px-8 py-16 text-center sm:px-16">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-lagoon-500/30 blur-3xl" aria-hidden />
          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-coral-500/20 blur-3xl" aria-hidden />
          <h2 className="relative mx-auto max-w-2xl font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Publish consistently, without the grind.
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-ink-300">Set up your first automated workflow today. It's free to start.</p>
          <Button asChild size="lg" className="relative mt-8">
            <Link to="/signup">
              Create your free account <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <footer className="border-t border-border py-10">
        <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <Logo />
          <p>© {new Date().getFullYear()} AutoBlog. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/login" className="hover:text-foreground">
              Sign in
            </Link>
            <Link to="/signup" className="hover:text-foreground">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
