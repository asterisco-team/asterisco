import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"

export default function ResetPassword() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [hasSession, setHasSession] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    document.title = "Reset your password | Asterisco"
    let active = true

    if (!supabase) {
      setFeedback({
        type: "error",
        message: "Password reset is not configured. Please try again later.",
      })
      setCheckingSession(false)
      return () => {
        active = false
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setHasSession(Boolean(session))
    })

    async function checkSession() {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        if (active) setHasSession(Boolean(data.session))
      } catch (error) {
        if (active) {
          setFeedback({
            type: "error",
            message: error instanceof Error
              ? error.message
              : "This password reset link is invalid or has expired.",
          })
        }
      } finally {
        if (active) setCheckingSession(false)
      }
    }

    void checkSession()
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  async function sendResetLink(event) {
    event.preventDefault()
    setFeedback(null)
    if (!supabase) {
      setFeedback({ type: "error", message: "Password reset is not configured." })
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      setFeedback({
        type: "success",
        message: "If an account exists for this email, we’ll send a password reset link.",
      })
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to send a password reset link.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  async function updatePassword(event) {
    event.preventDefault()
    setFeedback(null)
    if (!supabase || !hasSession) {
      setFeedback({ type: "error", message: "This password reset link is invalid or has expired." })
      return
    }
    if (password !== confirmPassword) {
      setFeedback({ type: "error", message: "The passwords do not match." })
      return
    }

    setSubmitting(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      setFeedback({ type: "success", message: "Your password was updated." })
      setPassword("")
      setConfirmPassword("")
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to update your password.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-svh bg-white text-[#202522]">
      <section className="mx-auto flex w-full max-w-[500px] flex-col px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-[38px]">
            {hasSession ? "Set a new password" : "Reset your password"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#737b75]">
            {hasSession
              ? "Choose a new password for your Asterisco account."
              : "Enter your email and we’ll send you a password reset link."}
          </p>
        </header>

        {checkingSession ? (
          <p aria-live="polite" className="text-center text-sm text-[#737b75]">
            Checking your reset link...
          </p>
        ) : hasSession ? (
          <form className="space-y-5" onSubmit={updatePassword}>
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                autoComplete="new-password"
                className="h-12 rounded-xl"
                id="new-password"
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm new password</Label>
              <Input
                autoComplete="new-password"
                className="h-12 rounded-xl"
                id="confirm-password"
                minLength={8}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </div>
            {feedback ? (
              <p
                aria-live="polite"
                className={`text-sm ${feedback.type === "success" ? "text-[#176b36]" : "text-[#b42318]"}`}
                role={feedback.type === "error" ? "alert" : "status"}
              >
                {feedback.message}
              </p>
            ) : null}
            <Button
              className="h-12 w-full rounded-xl bg-[#3ecf8e] text-sm font-semibold text-[#073b24] shadow-none hover:bg-[#32bd80]"
              disabled={submitting || password.length < 8 || confirmPassword.length < 8}
              type="submit"
            >
              {submitting ? "Updating password..." : "Update password"}
            </Button>
          </form>
        ) : (
          <form className="space-y-5" onSubmit={sendResetLink}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                autoComplete="email"
                autoCapitalize="none"
                className="h-12 rounded-xl"
                id="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </div>
            {feedback ? (
              <p
                aria-live="polite"
                className={`text-sm ${feedback.type === "success" ? "text-[#176b36]" : "text-[#b42318]"}`}
                role={feedback.type === "error" ? "alert" : "status"}
              >
                {feedback.message}
              </p>
            ) : null}
            <Button
              className="h-12 w-full rounded-xl bg-[#3ecf8e] text-sm font-semibold text-[#073b24] shadow-none hover:bg-[#32bd80]"
              disabled={submitting || !email.trim() || !supabase}
              type="submit"
            >
              {submitting ? "Sending reset link..." : "Send reset link"}
            </Button>
          </form>
        )}

        <a className="mt-8 text-center text-sm font-medium text-[#16803c] hover:underline" href="/">
          Back to Asterisco
        </a>
      </section>
    </main>
  )
}
