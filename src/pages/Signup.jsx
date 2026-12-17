import { useState } from "react"
import { format } from "date-fns"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  LoaderCircle,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import CountrySelect from "@/components/CountrySelect"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { supabase } from "@/lib/supabase"
import { formatLocalDate, getPreliminaryAgeGroup } from "@/lib/preliminaryAge"

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "We couldn't create your account. Please try again."
}

function PrivacyChoicesIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-10" fill="none" viewBox="0 0 30 14">
      <path
        clipRule="evenodd"
        d="M22.6 0H7.4a7 7 0 0 0 0 14h15.2a7 7 0 0 0 0-14ZM1.6 7a5.8 5.8 0 0 1 5.8-5.8h9.9l-3.1 11.6H7.4A5.8 5.8 0 0 1 1.6 7Z"
        fill="#0066FF"
        fillRule="evenodd"
      />
      <path
        d="M24.6 4a.6.6 0 0 1 0 .8L22.5 7l2.2 2.2a.6.6 0 0 1-.8.8L21.7 7.8l-2.2 2.2a.6.6 0 0 1-.8-.8L20.8 7l-2.2-2.2a.6.6 0 0 1 .8-.8l2.2 2.2L23.8 4a.6.6 0 0 1 .8 0Z"
        fill="#FFFFFF"
      />
      <path
        d="M12.7 4.1a.7.7 0 0 1 .1.8l-4.2 4.9a.8.8 0 0 1-.3.2.7.7 0 0 1-.7-.1L5.4 7.7a.6.6 0 0 1 .8-.8L8 8.6l3.8-4.5a.7.7 0 0 1 .9 0Z"
        fill="#0066FF"
      />
    </svg>
  )
}

export default function Signup() {
  const [step, setStep] = useState("consent")
  const [policyAccepted, setPolicyAccepted] = useState(false)
  const [policyAcceptedAt, setPolicyAcceptedAt] = useState("")
  const [country, setCountry] = useState(null)
  const [birthDate, setBirthDate] = useState()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [complete, setComplete] = useState(false)

  const ageGroup = getPreliminaryAgeGroup(birthDate)

  function continueToEligibility(event) {
    event.preventDefault()
    if (!policyAccepted) return
    setPolicyAcceptedAt(new Date().toISOString())
    setStep("eligibility")
  }

  function continueToAccount(event) {
    event.preventDefault()
    if (!country || !ageGroup) {
      setFeedback({
        type: "error",
        message: "Choose your country and a valid date of birth to continue.",
      })
      return
    }
    if (ageGroup === "Under 13") {
      setFeedback({
        type: "error",
        message: "You must be at least 13 years old to create an account.",
      })
      return
    }
    setFeedback(null)
    setStep("account")
  }

  async function createAccount(event) {
    event.preventDefault()
    setFeedback(null)

    if (!country || !ageGroup || ageGroup === "Under 13") {
      setFeedback({
        type: "error",
        message: ageGroup === "Under 13"
          ? "You must be at least 13 years old to create an account."
          : "Choose your country and a valid date of birth to continue.",
      })
      setStep("eligibility")
      return
    }

    if (!supabase) {
      setFeedback({
        type: "error",
        message: "Signup is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
      })
      return
    }

    const cleanUsername = username.trim()
    if (!cleanUsername || cleanUsername.length > 64) {
      setFeedback({ type: "error", message: "Choose a username between 1 and 64 characters." })
      return
    }

    setSubmitting(true)
    try {
      const { data: available, error: availabilityError } = await supabase.rpc(
        "dm_is_username_available",
        { requested_username: cleanUsername }
      )
      if (availabilityError) throw availabilityError
      if (typeof available !== "boolean") {
        throw new Error("The username availability check returned an unexpected response.")
      }
      if (!available) {
        setFeedback({ type: "error", message: "That username is already taken. Choose another one." })
        return
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth-confirmed`,
          data: {
            username: cleanUsername,
            country_code: country.code,
            birth_date: formatLocalDate(birthDate),
            privacy_policy_version: "2026-12-15",
            privacy_policy_accepted_at: policyAcceptedAt,
            terms_version: "2026-12-15",
            terms_accepted_at: policyAcceptedAt,
          },
        },
      })
      if (error) throw error

      setComplete(true)
      setFeedback({
        type: "success",
        message: data.session
          ? "Your account is ready."
          : `Check ${email.trim()} for a confirmation link to finish creating your account.`,
      })
    } catch (signupError) {
      setFeedback({ type: "error", message: getErrorMessage(signupError) })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-svh bg-white text-[#202522]">

      <section className="mx-auto flex w-full max-w-[500px] flex-col px-5 pb-16 pt-12 sm:px-8 sm:pt-16">
        {complete ? (
          <div aria-live="polite" className="py-10">
            <span className="mb-6 flex size-12 items-center justify-center rounded-full bg-[#edf8f0] text-[#16803c]">
              <Check aria-hidden="true" className="size-6" />
            </span>
            <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
              You&apos;re almost there.
            </h1>
            <p className="mt-3 text-base leading-7 text-[#737b75]">
              {feedback?.message}
            </p>
            {feedback?.type === "error" ? (
              <Button
                className="mt-7 h-11 rounded-xl bg-[#3ecf8e] px-5 font-semibold text-[#073b24] hover:bg-[#32bd80]"
                onClick={() => {
                  setComplete(false)
                  setFeedback(null)
                }}
                type="button"
              >
                Back to signup
              </Button>
            ) : null}
          </div>
        ) : step === "consent" ? (
          <form className="space-y-6" onSubmit={continueToEligibility}>
            <div className="space-y-3">
              <h1 className="text-center text-3xl font-semibold tracking-[-0.05em] sm:text-[38px]">
                Before you join
              </h1>
              <p className="text-center text-base leading-7 text-[#737b75]">
                Review how Asterisco handles information and the terms that apply to the app, including its YouTube features.
              </p>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-[#e3e8e4] p-4 text-base leading-7 text-[#59635d]">
              <input
                checked={policyAccepted}
                className="mt-1 size-4 accent-[#16803c]"
                onChange={(event) => setPolicyAccepted(event.target.checked)}
                required
                type="checkbox"
              />
              <span>
                I have read and agree to the{" "}
                <a className="font-medium underline" href="/privacy-policy">Privacy Policy</a>
                {" "}and{" "}
                <a className="font-medium underline" href="/terms-of-use">Terms of Use</a>.
              </span>
            </label>

            <Button
              className="h-12 w-full rounded-xl bg-[#3ecf8e] text-sm font-semibold text-[#073b24] shadow-none hover:bg-[#32bd80]"
              disabled={!policyAccepted}
              type="submit"
            >
              Agree and continue
              <ArrowRight aria-hidden="true" className="ml-2 size-4" />
            </Button>
          </form>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-[38px] text-center">
                {step === "eligibility" ? "Join Asterisco" : "Create your account"}
              </h1>
              <p className="mt-2 text-base leading-7 text-[#737b75] text-center">
                {step === "eligibility"
                  ? "A place to share and enjoy multimedia."
                  : "Choose a username and sign-in details."}
              </p>

              <div className="mb-5 mt-5 flex justify-center gap-2 text-sm font-medium text-[#737b75]">
                <span className={`size-2 rounded-full ${step === "eligibility" ? "bg-[#16803c]" : "bg-[#3ecf8e]"}`} />
                <span className={step === "eligibility" ? "text-[#16803c]" : ""}>Your details</span>
                <span aria-hidden="true" className="mx-1 h-px w-8 bg-[#e3e8e4]" />
                <span className={`size-2 rounded-full ${step === "account" ? "bg-[#16803c]" : "bg-[#d6ddd8]"}`} />
                <span className={step === "account" ? "text-[#16803c]" : ""}>Your account</span>
              </div>
            </div>

            {step === "eligibility" ? (
              <form className="space-y-6" onSubmit={continueToAccount}>
                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold" htmlFor="country">Country of residence</Label>
                  <CountrySelect country={country} onCountryChange={setCountry} />
                </div>

                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold">Date of birth</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        aria-label="Choose your date of birth"
                        className={`h-[48px] min-h-[48px] box-border w-full justify-start rounded-xl border border-[#dfe5e1] bg-white px-3 text-left text-base font-normal shadow-none hover:bg-[#fafcfb] ${birthDate ? "text-[#202522]" : "text-[#8b938e]"
                          }`}
                        type="button"
                        variant="outline"
                      >
                        <CalendarDays aria-hidden="true" className="mr-2 size-4 text-[#737b75]" />
                        {birthDate ? format(birthDate, "MMMM d, yyyy") : "Choose your date of birth"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent align="start" className="w-auto p-0">
                      <Calendar
                        captionLayout="dropdown"
                        disabled={{ after: new Date() }}
                        mode="single"
                        onSelect={setBirthDate}
                        selected={birthDate}
                        startMonth={new Date(1900, 0)}
                        endMonth={new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                  <details className="group text-[#858d88]">
                    <summary className="flex cursor-pointer list-none items-center justify-center gap-1.5 py-1 text-xs leading-5 hover:text-[#59635d]">
                      <Info aria-hidden="true" className="size-3.5" />
                      <span>About age and consent</span>
                      <ChevronDown
                        aria-hidden="true"
                        className="size-3.5 transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <p className="mx-auto max-w-sm px-2 pb-2 text-center text-xs leading-5">
                      Your age group is preliminary; this does not verify your age or parental consent.
                    </p>
                  </details>
                </div>

                {feedback?.type === "error" ? (
                  <p aria-live="polite" className="text-sm text-[#b42318]" role="alert">
                    {feedback.message}
                  </p>
                ) : null}

                <Button
                  className="h-12 w-full rounded-xl bg-[#3ecf8e] text-sm font-semibold text-[#073b24] shadow-none hover:bg-[#32bd80]"
                  type="submit"
                >
                  Continue
                  <ArrowRight aria-hidden="true" className="ml-2 size-4" />
                </Button>
              </form>
            ) : (
              <form className="space-y-5" onSubmit={createAccount}>
                <div className="rounded-xl bg-[#f5f8f6] px-4 py-3">
                  <div className="flex items-center justify-between gap-3 text-base">
                    <span className="font-medium text-[#303833]">Preliminary age group</span>
                    <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#16803c]">
                      {ageGroup}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#737b75]">
                    {country?.name} · Based on your entry.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold" htmlFor="username">Username</Label>
                  <div className="relative">
                    <UserRound aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89928c]" />
                    <Input
                      autoComplete="username"
                      autoCapitalize="none"
                      className="h-12 rounded-xl border-[#dfe5e1] pl-10 shadow-none focus-visible:border-[#3ecf8e] focus-visible:ring-[#3ecf8e]/25"
                      id="username"
                      maxLength={64}
                      onChange={(event) => setUsername(event.target.value)}
                      placeholder="Choose a username"
                      required
                      value={username}
                    />
                  </div>
                  <p className="text-sm text-[#858d88]">Usernames are unique, ignoring letter case.</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold" htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89928c]" />
                    <Input
                      autoComplete="email"
                      autoCapitalize="none"
                      className="h-12 rounded-xl border-[#dfe5e1] pl-10 shadow-none focus-visible:border-[#3ecf8e] focus-visible:ring-[#3ecf8e]/25"
                      id="email"
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      required
                      type="email"
                      value={email}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[15px] font-semibold" htmlFor="password">Password</Label>
                  <div className="relative">
                    <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#89928c]" />
                    <Input
                      autoComplete="new-password"
                      className="h-12 rounded-xl border-[#dfe5e1] px-10 shadow-none focus-visible:border-[#3ecf8e] focus-visible:ring-[#3ecf8e]/25"
                      id="password"
                      minLength={8}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                    />
                    <button
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#737b75] hover:text-[#202522]"
                      onClick={() => setShowPassword((current) => !current)}
                      type="button"
                    >
                      {showPassword
                        ? <EyeOff aria-hidden="true" className="size-4" />
                        : <Eye aria-hidden="true" className="size-4" />}
                    </button>
                  </div>
                  <p className="text-sm text-[#858d88]">Use at least 8 characters.</p>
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
                  disabled={submitting || !email.trim() || password.length < 8}
                  type="submit"
                >
                  {submitting ? (
                    <LoaderCircle aria-hidden="true" className="mr-2 size-4 animate-spin" />
                  ) : null}
                  {submitting ? "Creating your account..." : "Create account"}
                </Button>

                <Button
                  className="h-11 w-full rounded-xl text-sm text-[#59635d] hover:bg-[#f5f8f6]"
                  disabled={submitting}
                  onClick={() => {
                    setFeedback(null)
                    setStep("eligibility")
                  }}
                  type="button"
                  variant="ghost"
                >
                  <ArrowLeft aria-hidden="true" className="mr-2 size-4" />
                  Back to your details
                </Button>
              </form>
            )}

            {step !== "consent" ? (
              <p className="mt-4 text-center text-base leading-7 text-[#737b75]">
                Trouble signing up?{" "}
                <a
                  className="font-medium text-[#16803c] underline hover:text-[#126d34]"
                  href="mailto:support-aster@tenzsoft.app?subject=Account%20creation%20help"
                >
                  Contact support
                </a>
                .
              </p>
            ) : null}

            <p className="mt-8 text-center text-base leading-7 text-[#737b75]">
              By continuing, you agree to our{" "}
              <a className="underline hover:text-[#16803c]" href="/terms-of-use">Terms of Use</a>
              {" "}and{" "}
              <a className="underline hover:text-[#16803c]" href="/privacy-policy">Privacy Policy</a>.
            </p>
          </>
        )}

        {!complete && step === "consent" ? (
          <a
            className="mt-6 inline-flex self-center items-center gap-2 rounded-lg text-sm font-medium text-[#16803c] underline transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16803c]"
            href="/privacy-preferences"
            aria-label="Your Privacy Choices"
          >
            <PrivacyChoicesIcon />
            <span>Your Privacy Choices</span>
          </a>
        ) : null}
        {!complete && step !== "consent" ? (
          <p className="mt-6 text-center text-base leading-7 text-[#737b75]">
            Already have an account?{" "}
            <a
              className="inline-flex items-center gap-1 font-medium text-[#16803c] underline hover:text-[#126d34]"
              href="asterisco://Login"
            >
              Go
              <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          </p>
        ) : null}
      </section>
    </main>
  )
}
