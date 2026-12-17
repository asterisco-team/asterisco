import { useState } from "react"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "asterisco.privacy-preferences"
const DEFAULT_PREFERENCES = {
  necessary: true,
  analytics: false,
  marketing: false,
}

function isValidPreferences(value) {
  return Boolean(
    value
    && value.necessary === true
    && typeof value.analytics === "boolean"
    && typeof value.marketing === "boolean"
  )
}

function PreferenceRow({ name, description, checked, disabled, onChange }) {
  return (
    <label className="flex min-h-16 cursor-pointer items-center justify-between gap-4 border-b border-[#e3e8e4] py-3 last:border-0">
      <span className="flex flex-col gap-1">
        <span className="font-medium text-[#303833]">{name}</span>
        <span className="text-sm leading-5 text-[#737b75]">{description}</span>
      </span>
      <input
        aria-label={name}
        checked={checked}
        className="size-4 shrink-0 accent-[#16803c]"
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
    </label>
  )
}

function readSavedPreferences() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === null) return { preferences: DEFAULT_PREFERENCES, error: "" }

    const parsed = JSON.parse(saved)
    if (!isValidPreferences(parsed)) {
      throw new Error("Privacy preferences are invalid.")
    }

    return {
      preferences: {
        necessary: true,
        analytics: parsed.analytics,
        marketing: parsed.marketing,
      },
      error: "",
    }
  } catch (loadError) {
    console.error("Could not load privacy preferences.", loadError)
    return {
      preferences: DEFAULT_PREFERENCES,
      error: loadError instanceof Error
        ? loadError.message
        : "Could not load privacy preferences.",
    }
  }
}

export default function PrivacyPreferences() {
  const [initialState] = useState(readSavedPreferences)
  const [preferences, setPreferences] = useState(initialState.preferences)
  const [error, setError] = useState(initialState.error)

  function save(nextPreferences = preferences) {
    setError("")
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPreferences))
      window.location.assign("/signup")
    } catch (saveError) {
      console.error("Could not save privacy preferences.", saveError)
      setError(saveError instanceof Error
        ? saveError.message
        : "Could not save your preferences.")
    }
  }

  function setOptionalPreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }))
    setError("")
  }

  return (
    <main className="min-h-svh bg-white text-[#202522]">
      <section className="mx-auto flex w-full max-w-[500px] flex-col gap-6 px-5 pb-16 pt-8 sm:px-8 sm:pt-12">
        <a
          className="inline-flex items-center gap-2 self-start text-sm font-medium text-[#59635d] hover:text-[#16803c]"
          href="/signup"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to signup
        </a>

        <header className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-[-0.05em] sm:text-[38px]">
            Privacy and cookie preferences
          </h1>
          <p className="text-base leading-7 text-[#737b75]">
            Necessary storage keeps the site working. Optional analytics and marketing tools are not currently active; your choices are saved for when those options are available.
          </p>
        </header>

        <div className="rounded-xl border border-[#e3e8e4] px-4">
          <PreferenceRow
            checked
            description="Always on"
            disabled
            name="Necessary"
            onChange={() => {}}
          />
          <PreferenceRow
            checked={preferences.analytics}
            description="Optional analytics storage"
            name="Analytics"
            onChange={(value) => setOptionalPreference("analytics", value)}
          />
          <PreferenceRow
            checked={preferences.marketing}
            description="Optional marketing storage"
            name="Marketing"
            onChange={(value) => setOptionalPreference("marketing", value)}
          />
        </div>

        {error ? (
          <p aria-live="polite" className="text-sm text-[#b42318]" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <Button
            className="h-11 rounded-xl bg-[#3ecf8e] font-semibold text-[#073b24] hover:bg-[#32bd80]"
            onClick={() => save()}
            type="button"
          >
            Save preferences
          </Button>
          <Button
            className="h-11 rounded-xl"
            onClick={() => save(DEFAULT_PREFERENCES)}
            type="button"
            variant="outline"
          >
            Necessary only
          </Button>
          <Button
            className="h-11 rounded-xl"
            onClick={() => save({ necessary: true, analytics: true, marketing: true })}
            type="button"
            variant="outline"
          >
            Allow all
          </Button>
        </div>
      </section>
    </main>
  )
}
