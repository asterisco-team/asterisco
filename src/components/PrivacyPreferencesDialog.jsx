import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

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

export default function PrivacyPreferencesDialog() {
  const [open, setOpen] = useState(false)
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES)
  const [error, setError] = useState("")

  function openPreferences() {
    setError("")
    setPreferences(DEFAULT_PREFERENCES)

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved !== null) {
        const parsed = JSON.parse(saved)
        if (!isValidPreferences(parsed)) {
          throw new Error("Privacy preferences are invalid.")
        }
        setPreferences({
          necessary: true,
          analytics: parsed.analytics,
          marketing: parsed.marketing,
        })
      }
    } catch (loadError) {
      setError(loadError instanceof Error
        ? loadError.message
        : "Could not load privacy preferences.")
      console.error("Could not load privacy preferences.", loadError)
    }
    setOpen(true)
  }

  function save(nextPreferences = preferences) {
    setError("")
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPreferences))
      setPreferences(nextPreferences)
      setOpen(false)
    } catch (saveError) {
      setError(saveError instanceof Error
        ? saveError.message
        : "Could not save your preferences.")
      console.error("Could not save privacy preferences.", saveError)
    }
  }

  function setOptionalPreference(key, value) {
    setPreferences((current) => ({ ...current, [key]: value }))
    setError("")
  }

  return (
    <>
      <button
        className="mt-6 self-center text-center text-base font-medium leading-7 text-[#16803c] underline hover:text-[#126d34]"
        onClick={openPreferences}
        type="button"
      >
        Privacy and cookie preferences
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md gap-5 p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-[#202522]">
              Privacy and cookie preferences
            </DialogTitle>
            <DialogDescription className="text-base leading-7 text-[#737b75]">
              Necessary storage keeps the site working. Optional analytics and marketing tools are not currently active; your choices are saved for when those options are available.
            </DialogDescription>
          </DialogHeader>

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

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            <Button
              className="rounded-xl bg-[#3ecf8e] font-semibold text-[#073b24] hover:bg-[#32bd80]"
              onClick={() => save()}
              type="button"
            >
              Save preferences
            </Button>
            <Button
              className="rounded-xl"
              onClick={() => save(DEFAULT_PREFERENCES)}
              type="button"
              variant="outline"
            >
              Necessary only
            </Button>
            <Button
              className="rounded-xl"
              onClick={() => save({ necessary: true, analytics: true, marketing: true })}
              type="button"
              variant="outline"
            >
              Allow all
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
