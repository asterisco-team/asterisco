import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { supabase } from "@/lib/supabase"

const EXTRA_COUNTRIES = [
  { code: "AO", name: "Angola" },
]

export default function CountrySelect({ country: selectedCountry, onCountryChange }) {
  const [loading, setLoading] = useState(true)
  const [countries, setCountries] = useState([])
  const [country, setCountry] = useState(selectedCountry ?? null)
  const [error, setError] = useState("")
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    setCountry(selectedCountry ?? null)
  }, [selectedCountry])

  useEffect(() => {
    let active = true

    async function loadCountries() {
      setLoading(true)
      setError("")

      if (!supabase) {
        setError("The signup service is not configured.")
        setLoading(false)
        return
      }

      try {
        const { data, error: invokeError } = await supabase.functions.invoke("youtube-countries")
        if (invokeError) throw invokeError

        if (
          !Array.isArray(data?.countries)
          || data.countries.some((item) => (
            typeof item?.code !== "string"
            || typeof item?.name !== "string"
          ))
        ) {
          throw new Error("The country list response is invalid.")
        }

        const countriesByCode = new Map(
          [...EXTRA_COUNTRIES, ...data.countries].map((item) => [item.code, item])
        )
        const sortedCountries = [...countriesByCode.values()]
          .sort((first, second) => first.name.localeCompare(second.name))

        if (active) setCountries(sortedCountries)
      } catch (loadError) {
        console.error("Could not load YouTube-supported countries:", loadError)
        if (active) setError("Couldn't load countries. Check your connection and try again.")
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCountries()
    return () => {
      active = false
    }
  }, [retryCount])

  function handleChange(code) {
    const nextCountry = countries.find((item) => item.code === code) ?? null
    setCountry(nextCountry)
    onCountryChange(nextCountry)
  }

  return (
    <div className="space-y-2">
      <Select
        disabled={loading || Boolean(error)}
        onValueChange={handleChange}
        value={country?.code ?? ""}
      >
        <SelectTrigger
          aria-label="Country of residence"
          className="h-[48px] min-h-[48px] box-border w-full rounded-xl border border-[#dfe5e1] bg-white px-3 text-sm shadow-none focus-visible:border-[#3ecf8e] focus-visible:ring-[#3ecf8e]/25"
          id="country"
        >
          <SelectValue placeholder="Select your country" />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {countries.map(({ code, name }) => (
            <SelectItem key={code} value={code}>{name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {loading ? <p className="text-xs text-[#737b75]">Loading countries...</p> : null}
      {error ? (
        <div aria-live="polite" className="flex items-center justify-between gap-3" role="alert">
          <p className="text-xs text-[#b42318]">{error}</p>
          <Button
            className="h-8 shrink-0 rounded-lg px-3 text-xs"
            onClick={() => setRetryCount((current) => current + 1)}
            type="button"
            variant="outline"
          >
            Try again
          </Button>
        </div>
      ) : null}
    </div>
  )
}
