import { Link } from "react-router-dom"
import { useEffect, useMemo, useState } from "react"
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Check,
  FileText,
  Globe,
  PenLine,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react"
import { fetchStats, fetchPosts } from "@/lib/api"
import { getSessionUser } from "@/lib/session"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/ui/status-badge"
import { cn } from "@/lib/utils"

interface Stats {
  totalSites: number
  totalPosts: number
  activeWorkflows: number
  successRate: number
}

interface PostSummary {
  id: string
  title: string
  status: string
  createdAt: string
  publishedAt?: string | null
  scheduledAt?: string | null
  site?: { name: string; url: string }
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return "Good morning"
  if (h < 18) return "Good afternoon"
  return "Good evening"
}

const dateFmt = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" })
const dateTimeFmt = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  loading,
}: {
  label: string
  value: string | number
  hint: string
  icon: LucideIcon
  href: string
  loading: boolean
}) {
  return (
    <Link
      to={href}
      className="surface group relative flex flex-col justify-between gap-6 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-100 text-ink-600 transition-colors group-hover:bg-lagoon-50 group-hover:text-lagoon-700 dark:bg-ink-850 dark:text-ink-300 dark:group-hover:bg-lagoon-950 dark:group-hover:text-lagoon-300">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div>
        {loading ? (
          <div className="h-9 w-16 animate-pulse rounded-lg bg-muted" />
        ) : (
          <p className="font-display text-[34px] font-semibold leading-none tracking-tight text-ink-900 dark:text-ink-50">
            {value}
          </p>
        )}
        <p className="mt-2 text-[13px] text-muted-foreground">{hint}</p>
      </div>
    </Link>
  )
}

export default function DashboardHome() {
  const user = getSessionUser()
  const [stats, setStats] = useState<Stats>({ totalSites: 0, totalPosts: 0, activeWorkflows: 0, successRate: 0 })
  const [posts, setPosts] = useState<PostSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([fetchStats(), fetchPosts()])
      .then(([statsData, postsData]) => {
        if (cancelled) return
        if (statsData.success) setStats(statsData.data)
        if (postsData.success) setPosts(postsData.data)
      })
      .catch(() => !cancelled && setLoadError(true))
      .finally(() => !cancelled && setIsLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const recent = posts.slice(0, 6)
  const upcoming = useMemo(
    () =>
      posts
        .filter((p) => p.status === "SCHEDULED" && p.scheduledAt)
        .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
        .slice(0, 4),
    [posts]
  )

  const checklist = [
    { done: stats.totalSites > 0, title: "Connect your WordPress site", href: "/dashboard/sites", cta: "Connect site" },
    { done: stats.totalPosts > 0, title: "Generate your first article", href: "/dashboard/posts/new", cta: "Write post" },
    { done: stats.activeWorkflows > 0, title: "Put publishing on autopilot", href: "/dashboard/workflows", cta: "Create workflow" },
  ]
  const completed = checklist.filter((c) => c.done).length
  const showChecklist = !isLoading && completed < checklist.length

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</p>
          <h1 className="page-title mt-2">
            {greeting()}
            {user?.name ? `, ${user.name.split(" ")[0]}` : ""}.
          </h1>
          <p className="mt-1.5 text-[15px] text-muted-foreground">Here's what's happening across your blogs.</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/dashboard/workflows">
              <Workflow />
              Plan workflow
            </Link>
          </Button>
          <Button asChild>
            <Link to="/dashboard/posts/new">
              <PenLine />
              Write a post
            </Link>
          </Button>
        </div>
      </div>

      {loadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          We couldn't load your dashboard. Check your connection and refresh the page.
        </div>
      )}

      {/* Setup checklist */}
      {showChecklist && (
        <section className="surface overflow-hidden">
          <div className="flex flex-col gap-6 p-6 md:flex-row md:items-center">
            <div className="md:w-72 md:shrink-0">
              <div className="flex items-center gap-2 text-lagoon-700 dark:text-lagoon-300">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-semibold">Finish setting up</span>
              </div>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {completed} of {checklist.length} done — you're close to hands-free publishing.
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-lagoon-500 transition-all duration-500"
                  style={{ width: `${(completed / checklist.length) * 100}%` }}
                />
              </div>
            </div>
            <ol className="grid flex-1 gap-2 sm:grid-cols-3">
              {checklist.map((item, i) => (
                <li key={item.title}>
                  <Link
                    to={item.href}
                    className={cn(
                      "group flex h-full items-start gap-3 rounded-xl border p-3.5 transition-colors",
                      item.done
                        ? "border-transparent bg-muted/60"
                        : "border-border hover:border-lagoon-300 hover:bg-lagoon-50/50 dark:hover:border-lagoon-800 dark:hover:bg-lagoon-950/30"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                        item.done ? "bg-lagoon-600 text-white" : "border border-input text-muted-foreground"
                      )}
                    >
                      {item.done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className={cn("block text-sm font-medium", item.done && "text-muted-foreground line-through")}>
                        {item.title}
                      </span>
                      {!item.done && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-lagoon-700 dark:text-lagoon-300">
                          {item.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Connected sites" value={stats.totalSites} hint="WordPress destinations" icon={Globe} href="/dashboard/sites" loading={isLoading} />
        <StatCard label="Posts" value={stats.totalPosts} hint="Drafts, scheduled & live" icon={FileText} href="/dashboard/posts" loading={isLoading} />
        <StatCard label="Active workflows" value={stats.activeWorkflows} hint="Publishing on autopilot" icon={Workflow} href="/dashboard/workflows" loading={isLoading} />
        <StatCard
          label="Publish success"
          value={stats.totalPosts ? `${stats.successRate}%` : "—"}
          hint="Of completed publish attempts"
          icon={ArrowUpRight}
          href="/dashboard/posts"
          loading={isLoading}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        {/* Recent posts */}
        <section className="surface overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="text-[15px] font-semibold">Recent posts</h2>
            <Link to="/dashboard/posts" className="inline-flex items-center gap-1 text-sm font-medium text-lagoon-700 hover:underline dark:text-lagoon-300">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {isLoading ? (
            <div className="space-y-3 p-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lagoon-50 text-lagoon-700 dark:bg-lagoon-950 dark:text-lagoon-300">
                <PenLine className="h-5 w-5" />
              </div>
              <p className="mt-4 font-display text-lg font-semibold">Your first article is a click away</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Give AutoBlog a topic — it writes, optimises and publishes it to your site.
              </p>
              <Button asChild className="mt-5">
                <Link to="/dashboard/posts/new">Write a post</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((post) => (
                <li key={post.id}>
                  <Link
                    to={`/dashboard/posts/${post.id}/edit`}
                    className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-900 dark:text-ink-50">{post.title}</p>
                      <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                        {post.site?.name ?? "—"} ·{" "}
                        {post.publishedAt ? `Published ${dateFmt.format(new Date(post.publishedAt))}` : `Created ${dateFmt.format(new Date(post.createdAt))}`}
                      </p>
                    </div>
                    <StatusBadge status={post.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Upcoming */}
        <section className="surface h-fit">
          <div className="flex items-center gap-2 border-b border-border px-6 py-4">
            <CalendarClock className="h-4 w-4 text-ink-500" />
            <h2 className="text-[15px] font-semibold">Coming up</h2>
          </div>
          {upcoming.length === 0 ? (
            <div className="px-6 py-8 text-sm text-muted-foreground">
              Nothing scheduled yet. Schedule a post or create a workflow to fill your calendar.
            </div>
          ) : (
            <ol className="space-y-1 p-3">
              {upcoming.map((post) => {
                const d = new Date(post.scheduledAt!)
                return (
                  <li key={post.id} className="flex gap-3 rounded-xl p-3 hover:bg-muted/50">
                    <div className="flex w-11 shrink-0 flex-col items-center rounded-lg border border-border bg-background py-1">
                      <span className="text-[10px] font-semibold uppercase text-coral-600">
                        {d.toLocaleString(undefined, { month: "short" })}
                      </span>
                      <span className="font-display text-lg font-semibold leading-none">{d.getDate()}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{post.title}</p>
                      <p className="text-[13px] text-muted-foreground">{dateTimeFmt.format(d)}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  )
}
