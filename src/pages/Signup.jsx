import { useState } from "react"
import { format } from "date-fns"
import {
  Asterisk,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Eye,
  EyeOff,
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

const ageGroups = [
  { maxAge: 12, label: "Under 13" },
  { maxAge: 15, label: "13–15" },
  { maxAge: 17, label: "16–17" },
  { maxAge: Infinity, label: "18+" },
]

function getAgeGroup(dateOfBirth) {
  if (!(dateOfBirth instanceof Date) || Number.isNaN(dateOfBirth.getTime())) return null
  const today = new Date()
  if (dateOfBirth > today) return null

  let age = today.getFullYear() - dateOfBirth.getFullYear()
  if (
    today.getMonth() < dateOfBirth.getMonth()
    || (today.getMonth() === dateOfBirth.getMonth() && today.getDate() < dateOfBirth.getDate())
  ) age -= 1

  return ageGroups.find((group) => age <= group.maxAge)?.label ?? null
}

function formatLocalDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "We couldn't create your account. Please try again."
}

export default function Signup() {
  const [step, setStep] = useState("eligibility")
  const [country, setCountry] = useState(null)
  const [birthDate, setBirthDate] = useState()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [complete, setComplete] = useState(false)

  const ageGroup = getAgeGroup(birthDate)

  function continueToAccount(event) {
    event.preventDefault()
    if (!country || !ageGroup) {
      setFeedback({
        type: "error",
        message: "Choose your country and a valid date of birth to continue.",
      })
      return
    }
    setFeedback(null)
    setStep("account")
  }

  async function createAccount(event) {
    event.preventDefault()
    setFeedback(null)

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
            <p className="mt-3 text-sm leading-6 text-[#737b75]">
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
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-[38px] text-center">
                {step === "eligibility" ? "Join Asterisco" : "Create your account"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-[#737b75] text-center">
                {step === "eligibility"
                  ? "A place to share and enjoy multimedia."
                  : "Choose a username and sign-in details."}
              </p>

              <div className="mb-5 mt-5 flex justify-center gap-2 text-xs font-medium text-[#737b75]">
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
                  <Label className="text-[13px] font-medium" htmlFor="country">Country of residence</Label>
                  <CountrySelect country={country} onCountryChange={setCountry} />
                </div>

                <div className="space-y-2">
                  <Label className="text-[13px] font-medium">Date of birth</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        aria-label="Choose your date of birth"
                        className={`h-[48px] min-h-[48px] box-border w-full justify-start rounded-xl border border-[#dfe5e1] bg-white px-3 text-left text-sm font-normal shadow-none hover:bg-[#fafcfb] ${birthDate ? "text-[#202522]" : "text-[#8b938e]"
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
                  <p className="text-xs leading-5 text-[#858d88] text-center">
                    We use your age to enable multimedia features.
                  </p>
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
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-[#303833]">Preliminary age group</span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#16803c]">
                      {ageGroup}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#737b75]">
                    {country?.name} · Based on your entry.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label className="text-[13px] font-medium" htmlFor="username">Username</Label>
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
                  <p className="text-xs text-[#858d88]">Usernames are unique, ignoring letter case.</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-[13px] font-medium" htmlFor="email">Email</Label>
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
                  <Label className="text-[13px] font-medium" htmlFor="password">Password</Label>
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
                  <p className="text-xs text-[#858d88]">Use at least 8 characters.</p>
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

            <p className="mt-8 text-center text-xs leading-5 text-[#858d88]">
              By continuing, you agree to our{" "}
              <a className="underline hover:text-[#16803c]" href="/terms-of-use">Terms of Use</a>
              {" "}and{" "}
              <a className="underline hover:text-[#16803c]" href="/privacy-policy">Privacy Policy</a>.
            </p>
          </>
        )}
      </section>
    </main>
  )
}
