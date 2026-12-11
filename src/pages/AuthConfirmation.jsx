import { useEffect, useState } from "react"
import { ExternalLink } from "lucide-react"
import { supabase } from "@/lib/supabase"

const APP_LINK = "asterisco://Login?confirmed=1"

export default function AuthConfirmation() {
  // What: Confirmation status.
  // Does: Tracks whether verification is in progress, successful, or unsuccessful.
  const [status, setStatus] = useState("loading")
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    document.title = status === "confirmed" ? "Email confirmed | Asterisco" : "Confirm account | Asterisco"
  }, [status])

  // What: Email confirmation handler.
  // Does: Exchanges the Supabase code or checks for an existing session, then updates the status.
  useEffect(() => {
    async function confirm() {
      if (!supabase) {
        setStatus("error")
        return
      }
      const params = new URLSearchParams(window.location.search)
      const code = params.get("code")
      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
        } else {
          const { data } = await supabase.auth.getSession()
          if (!data.session) {
            await new Promise((r) => setTimeout(r, 1000))
            const retry = await supabase.auth.getSession()
            if (!retry.data.session) throw new Error("No session")
          }
        }
        setStatus("confirmed")
      } catch {
        setStatus("error")
      }
    }
    confirm()
  }, [])

  // What: Native app handoff.
  // Does: Counts down after confirmation and attempts to open the app when the timer expires.
  useEffect(() => {
    if (status !== "confirmed") return
    if (countdown <= 0) {
      window.location.href = APP_LINK
      return
    }
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [status, countdown])

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-12 text-[#202522] dark:bg-[#101311] dark:text-[#f1f3f1]">
      <section className="w-full max-w-[440px] text-center">
        {status === "loading" && (
          <>
            <h1 className="text-[28px] font-semibold tracking-[-0.055em]">Confirming your account</h1>
            <p className="page-description mt-2 text-sm leading-6 text-[#737b75] dark:text-[#a3ada6]">
              Please wait while we verify your confirmation link.
            </p>
          </>
        )}

        {status === "confirmed" && (
          <>
            <h1 className="text-[28px] font-semibold tracking-[-0.055em]">Email confirmed</h1>
            <p className="page-description mt-2 text-sm leading-6 text-[#737b75] dark:text-[#a3ada6]">
              Your asterisco account is confirmed. Redirecting you to the app in {countdown}s...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <h1 className="text-[28px] font-semibold tracking-[-0.055em]">Confirmation not completed</h1>
            <p className="page-description mt-2 text-sm leading-6 text-[#737b75] dark:text-[#a3ada6]">
              This link expired or was used.
            </p>
          </>
        )}

        <p className="page-description mt-6 text-xs leading-6 text-[#737b75] dark:text-[#a3ada6] sm:text-sm">
          Redirect stuck? Refresh or{" "}
          <a
            className="inline-flex items-center font-medium text-[#16803c] hover:underline dark:text-[#8bd4a8]"
            href={APP_LINK}
          >
            open the app
            <ExternalLink aria-hidden="true" className="ml-1 size-3.5" />
          </a>
          .
        </p>

        <button
          onClick={() => window.location.reload()}
          type="button"
          className="mt-3 rounded-lg border border-[#dfe5e1] px-4 py-2 text-sm font-medium text-[#59635d] transition-colors hover:bg-[#f5f8f6] hover:text-[#202522] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16803c] dark:border-[#3a423d] dark:text-[#c2cbc5] dark:hover:bg-[#202622] dark:hover:text-white"
        >
          Refresh the page
        </button>
      </section>
    </main>
  )
}