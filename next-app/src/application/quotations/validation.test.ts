import assert from "node:assert/strict"
import test from "node:test"
import { isStatus, readQuotation } from "./validation.ts"

function request() {
  const data = new FormData()
  for (const [key, value] of Object.entries({
    fullName: " Ana Pérez ", email: "ana@example.com", phone: "+593 99 123 4567",
    eventType: "Congreso", description: "Dos jornadas de conferencias", idempotencyKey: "test-request-001",
  })) data.set(key, value)
  return data
}

test("normaliza los campos públicos y descarta los campos administrativos", () => {
  const data = request()
  data.set("admin_notes", "Texto público")
  data.set("status", "accepted")
  const input = readQuotation(data)
  assert.equal(input.fullName, "Ana Pérez")
  assert.equal(input.eventDate, undefined)
  assert.equal(input.estimatedAttendees, undefined)
  assert.equal("admin_notes" in input, false)
  assert.equal("status" in input, false)
})

test("rechaza fechas imposibles, asistentes inválidos y datos de contacto incompletos", () => {
  for (const [key, value] of [
    ["eventDate", "2027-02-29"], ["estimatedAttendees", "1.5"], ["estimatedAttendees", "2147483648"],
    ["email", "ana@"], ["phone", "abc"], ["fullName", " "], ["description", "x".repeat(4001)],
  ]) {
    const data = request()
    data.set(key, value)
    assert.throws(() => readQuotation(data))
  }
})

test("acepta fechas bisiestas y reconoce únicamente estados del módulo", () => {
  const data = request()
  data.set("eventDate", "2028-02-29")
  data.set("estimatedAttendees", "120")
  assert.equal(readQuotation(data).estimatedAttendees, 120)
  assert.equal(isStatus("quoted"), true)
  assert.equal(isStatus("constructor"), false)
})
