import Link from "next/link"
import { requireAdminPage } from "@/lib/admin-guard"
import { EventForm } from "../event-form"

export default async function NewEventPage() {
  await requireAdminPage()

  return (
    <section className="admin-hero event-admin-section">
      <Link href="/admin/eventos">← Eventos y galería</Link>
      <h1 className="admin-heading">Nuevo evento</h1>
      <EventForm />
    </section>
  )
}
