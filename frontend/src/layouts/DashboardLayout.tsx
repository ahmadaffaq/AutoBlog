import { Outlet, NavLink, Link, useLocation, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  Globe,
  FileText,
  Workflow,
  Settings,
  LogOut,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  PenLine,
  ArrowRight,
} from "lucide-react"
import ThemeToggle from "../components/ui/ThemeToggle"
import { Logo } from "@/components/brand/Logo"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { clearSession, getSessionUser, getToken, type SessionUser } from "@/lib/session"
import { cn } from "@/lib/utils"

const navSections = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", href: "/dashboard", icon: LayoutDashboard, end: true },
      { name: "Posts", href: "/dashboard/posts", icon: FileText },
      { name: "Workflows", href: "/dashboard/workflows", icon: Workflow },
    ],
  },
  {
    label: "Setup",
    items: [
      { name: "Sites", href: "/dashboard/sites", icon: Globe },
      { name: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
]

const pageTitles: Array<[RegExp, string]> = [
  [/^\/dashboard\/?$/, "Overview"],
  [/^\/dashboard\/posts\/new/, "New post"],
  [/^\/dashboard\/posts\/[^/]+\/edit/, "Edit post"],
  [/^\/dashboard\/posts/, "Posts"],
  [/^\/dashboard\/workflows/, "Workflows"],
  [/^\/dashboard\/sites\/[^/]+\/social/, "Social accounts"],
  [/^\/dashboard\/sites\/[^/]+\/edit/, "Edit site"],
  [/^\/dashboard\/sites/, "Sites"],
  [/^\/dashboard\/settings/, "Settings"],
]

const onboardingSteps = [
  {
    title: "Connect a WordPress site",
    body: "Add your site URL and an Application Password so AutoBlog can publish for you.",
    href: "/dashboard/sites",
  },
  {
    title: "Write your first post",
    body: "Give AutoBlog a topic and keywords — it drafts the article, SEO title, meta and schema.",
    href: "/dashboard/posts/new",
  },
  {
    title: "Automate with a workflow",
    body: "Plan weeks of topics and pick a schedule. Posts publish themselves at the right time.",
    href: "/dashboard/workflows",
  },
]

export default function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("sidebar-collapsed") === "1")
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showGuide, setShowGuide] = useState(false)

  useEffect(() => {
    const sessionUser = getSessionUser()
    if (!getToken() || !sessionUser) {
      navigate("/login", { replace: true })
      return
    }
    setUser(sessionUser)
    if (!localStorage.getItem("hasSeenGuidance")) setShowGuide(true)
  }, [navigate])

  useEffect(() => setMobileOpen(false), [location.pathname])

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", collapsed ? "1" : "0")
  }, [collapsed])

  const handleLogout = () => {
    clearSession()
    navigate("/login", { replace: true })
  }

  const closeGuide = () => {
    setShowGuide(false)
    localStorage.setItem("hasSeenGuidance", "true")
  }

  const title = pageTitles.find(([re]) => re.test(location.pathname))?.[1] ?? "Dashboard"
  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const sidebar = (isMobile: boolean) => {
    const isCollapsed = collapsed && !isMobile
    return (
      <div className="flex h-full flex-col">
        <div className={cn("flex h-16 items-center", isCollapsed ? "justify-center px-2" : "justify-between px-5")}>
          <Link to="/dashboard" aria-label="AutoBlog home">
            <Logo collapsed={isCollapsed} />
          </Link>
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className={cn("pb-2 pt-3", isCollapsed ? "px-3" : "px-4")}>
          <Button
            asChild
            className={cn("w-full", isCollapsed && "px-0")}
            title={isCollapsed ? "New post" : undefined}
          >
            <Link to="/dashboard/posts/new">
              <PenLine />
              {!isCollapsed && "New post"}
            </Link>
          </Button>
        </div>

        <nav className={cn("flex-1 space-y-6 overflow-y-auto py-4", isCollapsed ? "px-3" : "px-4")}>
          {navSections.map((section) => (
            <div key={section.label}>
              {!isCollapsed && (
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-400">
                  {section.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.href}>
                      <NavLink
                        to={item.href}
                        end={item.end}
                        title={isCollapsed ? item.name : undefined}
                        className={({ isActive }) =>
                          cn(
                            "group relative flex items-center gap-3 rounded-xl py-2 text-sm font-medium transition-colors",
                            isCollapsed ? "justify-center px-0" : "px-3",
                            isActive
                              ? "bg-lagoon-50 text-lagoon-800 dark:bg-lagoon-950/60 dark:text-lagoon-200"
                              : "text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-850 dark:hover:text-ink-50"
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && !isCollapsed && (
                              <span className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-lagoon-600" />
                            )}
                            <Icon className="h-[18px] w-[18px] shrink-0" />
                            {!isCollapsed && item.name}
                          </>
                        )}
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className={cn("border-t border-border p-3", isCollapsed && "flex flex-col items-center gap-2")}>
          <div className={cn("flex items-center gap-3 rounded-xl p-2", !isCollapsed && "hover:bg-muted")}>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-900 text-[13px] font-semibold text-ink-50 dark:bg-ink-100 dark:text-ink-900">
              {initials}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink-900 dark:text-ink-50">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            )}
            {!isCollapsed && (
              <button
                onClick={handleLogout}
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-ink-200 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-ink-50"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
          {isCollapsed && (
            <button
              onClick={handleLogout}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Log out"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-64"
        )}
      >
        {sidebar(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-surface shadow-lift animate-in slide-in-from-left duration-200">
            {sidebar(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/80 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="hidden rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground lg:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <PanelLeftOpen className="h-[18px] w-[18px]" /> : <PanelLeftClose className="h-[18px] w-[18px]" />}
            </button>
            <span className="mx-1 hidden h-5 w-px bg-border lg:block" />
            <p className="truncate text-sm font-medium text-ink-700 dark:text-ink-200">{title}</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <HelpCircle className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">Getting started</span>
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>

      <Dialog open={showGuide} onOpenChange={(open) => (open ? setShowGuide(true) : closeGuide())}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <p className="eyebrow">Getting started</p>
            <DialogTitle className="font-display text-2xl font-semibold">
              Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""} 👋
            </DialogTitle>
            <DialogDescription>Three steps to a blog that keeps itself fresh.</DialogDescription>
          </DialogHeader>
          <ol className="mt-2 space-y-2">
            {onboardingSteps.map((step, i) => (
              <li key={step.title}>
                <Link
                  to={step.href}
                  onClick={closeGuide}
                  className="group flex items-start gap-4 rounded-xl border border-border p-4 transition-colors hover:border-lagoon-300 hover:bg-lagoon-50/60 dark:hover:border-lagoon-800 dark:hover:bg-lagoon-950/40"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-900 font-display text-sm font-semibold text-white dark:bg-ink-100 dark:text-ink-900">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-900 dark:text-ink-50">{step.title}</span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">{step.body}</span>
                  </span>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-lagoon-600" />
                </Link>
              </li>
            ))}
          </ol>
          <div className="mt-2 flex justify-end">
            <Button variant="ink" onClick={closeGuide}>
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
