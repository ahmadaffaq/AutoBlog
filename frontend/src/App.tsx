import { lazy, Suspense } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import { Loader2 } from "lucide-react"
import LandingPage from "./pages/LandingPage"
import Signup from "./pages/Signup"
import Login from "./pages/Login"

// Dashboard code (editor, workflow planner…) is loaded only after sign-in,
// keeping the public pages fast.
const DashboardLayout = lazy(() => import("./layouts/DashboardLayout"))
const DashboardHome = lazy(() => import("./pages/dashboard/DashboardHome"))
const Sites = lazy(() => import("./pages/dashboard/Sites"))
const EditSite = lazy(() => import("./pages/dashboard/EditSite"))
const SiteSocial = lazy(() => import("./pages/dashboard/SiteSocial"))
const Posts = lazy(() => import("./pages/dashboard/Posts"))
const NewPost = lazy(() => import("./pages/dashboard/NewPost"))
const EditPost = lazy(() => import("./pages/dashboard/EditPost"))
const Workflows = lazy(() => import("./pages/dashboard/Workflows"))
const Settings = lazy(() => import("./pages/dashboard/Settings"))

function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground" role="status" aria-label="Loading">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  )
}

const page = (el: React.ReactNode) => <Suspense fallback={<PageLoader />}>{el}</Suspense>

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={page(<DashboardLayout />)}>
        <Route index element={page(<DashboardHome />)} />
        <Route path="sites" element={page(<Sites />)} />
        <Route path="sites/:id/edit" element={page(<EditSite />)} />
        <Route path="sites/:id/social" element={page(<SiteSocial />)} />
        <Route path="posts" element={page(<Posts />)} />
        <Route path="posts/new" element={page(<NewPost />)} />
        <Route path="posts/:id/edit" element={page(<EditPost />)} />
        <Route path="workflows" element={page(<Workflows />)} />
        <Route path="settings" element={page(<Settings />)} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
