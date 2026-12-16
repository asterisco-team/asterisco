import assert from "node:assert/strict"
import test from "node:test"
import { formatLocalDate, getPreliminaryAgeGroup } from "../src/lib/preliminaryAge.js"

test("getPreliminaryAgeGroup uses completed years at age boundaries", () => {
  const today = new Date()
  const birthdayAtAge = (age) => new Date(
    today.getFullYear() - age,
    today.getMonth(),
    today.getDate()
  )

  assert.equal(getPreliminaryAgeGroup(birthdayAtAge(12)), "Under 13")
  assert.equal(getPreliminaryAgeGroup(birthdayAtAge(13)), "13–15")
  assert.equal(getPreliminaryAgeGroup(birthdayAtAge(16)), "16–17")
  assert.equal(getPreliminaryAgeGroup(birthdayAtAge(18)), "18+")
})

test("getPreliminaryAgeGroup rejects invalid and future dates", () => {
  assert.equal(getPreliminaryAgeGroup(new Date(Number.NaN)), null)

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  assert.equal(getPreliminaryAgeGroup(tomorrow), null)
})

test("formatLocalDate preserves the local calendar date", () => {
  assert.equal(formatLocalDate(new Date(2020, 0, 2)), "2020-01-02")
})
