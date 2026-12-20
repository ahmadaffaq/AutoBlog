import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react"
import AuthShell, { FieldError, FormAlert } from "@/components/auth/AuthShell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { errorMessage, saveSession } from "@/lib/session"

export default function Login() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.email.trim()) next.email = "Enter your email address"
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "That doesn't look like a valid email"
    if (!form.password) next.password = "Enter your password"
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try {
      const { data } = await api.post("/api/auth/login", form)
      saveSession(data.data.token, data.data.user)
      navigate("/dashboard", { replace: true })
    } catch (error) {
      setErrors({ general: errorMessage(error, "Login failed. Please try again.") })
    } finally {
      setIsLoading(false)
    }
  }

  const update = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name] || errors.general) setErrors((er) => ({ ...er, [name]: "", general: "" }))
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to keep your content calendar running."
      footer={
        <>
          New to AutoBlog?{" "}
          <Link to="/signup" className="font-medium text-lagoon-700 hover:underline dark:text-lagoon-300">
            Create an account
          </Link>
        </>
      }
    >
      <FormAlert message={errors.general} />
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={update}
            aria-invalid={!!errors.email}
            className="mt-1.5 h-11"
            autoFocus
          />
          <FieldError message={errors.email} />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-1.5">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Your password"
              value={form.password}
              onChange={update}
              aria-invalid={!!errors.password}
              className="h-11 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError message={errors.password} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : null}
          {isLoading ? "Signing in…" : "Sign in"}
          {!isLoading && <ArrowRight />}
        </Button>
      </form>
    </AuthShell>
  )
}
