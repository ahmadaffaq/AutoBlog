import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowRight, Check, Eye, EyeOff, Loader2 } from "lucide-react"
import AuthShell, { FieldError, FormAlert } from "@/components/auth/AuthShell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { errorMessage, saveSession } from "@/lib/session"
import { cn } from "@/lib/utils"

const passwordRules = [
  { label: "8+ characters", test: (p: string) => p.length >= 8 },
  { label: "A letter", test: (p: string) => /[A-Za-z]/.test(p) },
  { label: "A number", test: (p: string) => /[0-9]/.test(p) },
]

export default function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const passed = useMemo(() => passwordRules.map((r) => r.test(form.password)), [form.password])

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = "Tell us your name"
    if (!form.email.trim()) next.email = "Enter your email address"
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "That doesn't look like a valid email"
    if (!passed.every(Boolean)) next.password = "Use at least 8 characters, with a letter and a number"
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setIsLoading(true)
    try {
      const { data } = await api.post("/api/auth/signup", form)
      saveSession(data.data.token, data.data.user)
      localStorage.removeItem("hasSeenGuidance")
      navigate("/dashboard", { replace: true })
    } catch (error) {
      setErrors({ general: errorMessage(error, "We couldn't create your account. Please try again.") })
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
      title="Start publishing on autopilot"
      subtitle="Free plan includes 5 AI posts a month. No card required."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-lagoon-700 hover:underline dark:text-lagoon-300">
            Sign in
          </Link>
        </>
      }
    >
      <FormAlert message={errors.general} />
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="Jane Cooper"
            value={form.name}
            onChange={update}
            aria-invalid={!!errors.name}
            className="mt-1.5 h-11"
            autoFocus
          />
          <FieldError message={errors.name} />
        </div>

        <div>
          <Label htmlFor="email">Work email</Label>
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
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={update}
              aria-invalid={!!errors.password}
              aria-describedby="password-rules"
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
          <ul id="password-rules" className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
            {passwordRules.map((rule, i) => (
              <li
                key={rule.label}
                className={cn(
                  "inline-flex items-center gap-1.5 text-[13px] transition-colors",
                  passed[i] ? "text-lagoon-700 dark:text-lagoon-300" : "text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full border",
                    passed[i] ? "border-lagoon-600 bg-lagoon-600 text-white" : "border-input"
                  )}
                >
                  {passed[i] && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
                {rule.label}
              </li>
            ))}
          </ul>
          <FieldError message={errors.password} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? <Loader2 className="animate-spin" /> : null}
          {isLoading ? "Creating account…" : "Create account"}
          {!isLoading && <ArrowRight />}
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          By creating an account you agree to our Terms and Privacy Policy.
        </p>
      </form>
    </AuthShell>
  )
}
