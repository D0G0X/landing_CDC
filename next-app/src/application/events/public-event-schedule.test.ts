import assert from "node:assert/strict"
import test from "node:test"
import type { EventRecord } from "../../domain/entities/event"
import { formatEventDate, groupPublishedEvents } from "./public-event-schedule.ts"

function published(title: string, date: string | null, hour: string | null = null): EventRecord {
  return {
    id: title, slug: title, title, description: "", location: "", status: "published",
    eventDate: date, startTime: hour, endTime: null, images: [],
  }
}

test("agrupa por el día de Manta y deja al final los eventos sin fecha", () => {
  const events = [
    published("Sin fecha", null),
    published("Próximo", "2026-12-10"),
    published("Temprano", "2026-12-07", "07:30"),
    published("Tarde", "2026-12-07", "17:00"),
    published("Pasado", "2026-12-06"),
    published("Antiguo", "2026-09-01"),
  ]

  const beforeMidnight = groupPublishedEvents(events, new Date("2026-12-08T04:59:00Z"))
  assert.deepEqual(beforeMidnight.upcoming.map(({ title }) => title), ["Temprano", "Tarde", "Próximo", "Sin fecha"])
  assert.deepEqual(beforeMidnight.archive.map(({ title }) => title), ["Pasado", "Antiguo"])

  const afterMidnight = groupPublishedEvents(events, new Date("2026-12-08T05:00:00Z"))
  assert.deepEqual(afterMidnight.archive.map(({ title }) => title), ["Temprano", "Tarde", "Pasado", "Antiguo"])
})

test("presenta la fecha de base de datos sin desplazarla al día anterior", () => {
  assert.equal(formatEventDate("2026-12-07"), "7 de diciembre de 2026")
})
