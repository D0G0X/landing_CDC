import type { EventRecord } from "../../domain/entities/event"

const mantaDate = new Intl.DateTimeFormat("en", {
  timeZone: "America/Guayaquil", year: "numeric", month: "2-digit", day: "2-digit",
})
const visibleDate = new Intl.DateTimeFormat("es-EC", { dateStyle: "long", timeZone: "UTC" })

function localDay(now: Date): string {
  const parts = Object.fromEntries(mantaDate.formatToParts(now).map(({ type, value }) => [type, value]))
  return [parts.year, parts.month, parts.day].join("-")
}

export function groupPublishedEvents(events: EventRecord[], now = new Date()) {
  const today = localDay(now)
  const upcoming: EventRecord[] = []
  const archive: EventRecord[] = []
  const pendingDate: EventRecord[] = []

  for (const event of events) {
    if (!event.eventDate) pendingDate.push(event)
    else if (event.eventDate >= today) upcoming.push(event)
    else archive.push(event)
  }

  const byDate = (a: EventRecord, b: EventRecord) => (a.eventDate ?? "").localeCompare(b.eventDate ?? "")
  const byTime = (a: EventRecord, b: EventRecord) => (a.startTime ?? "24:00").localeCompare(b.startTime ?? "24:00")
  const byTitle = (a: EventRecord, b: EventRecord) => a.title.localeCompare(b.title, "es") || a.slug.localeCompare(b.slug)
  upcoming.sort((a, b) => byDate(a, b) || byTime(a, b) || byTitle(a, b))
  archive.sort((a, b) => byDate(b, a) || byTime(a, b) || byTitle(a, b))
  pendingDate.sort(byTitle)
  return { upcoming: upcoming.concat(pendingDate), archive }
}

export function formatEventDate(date: string): string {
  return visibleDate.format(new Date(date + "T00:00:00Z"))
}

export function formatEventHours(start: string | null, end: string | null): string | null {
  if (start && end) return start.slice(0, 5) + "–" + end.slice(0, 5)
  if (start) return start.slice(0, 5)
  return end ? "Hasta las " + end.slice(0, 5) : null
}
