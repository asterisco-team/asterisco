const ageGroups = [
  { maxAge: 12, label: "Under 13" },
  { maxAge: 15, label: "13–15" },
  { maxAge: 17, label: "16–17" },
  { maxAge: Infinity, label: "18+" },
]

export function getPreliminaryAgeGroup(dateOfBirth) {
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

export function formatLocalDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")
}
