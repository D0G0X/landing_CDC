import Link from "next/link"

export default function AdminHomePage() {
  return <main className="shell"><header className="site-header"><Link className="brand" href="/">CCU ULEAM</Link><Link href="/">Volver al sitio</Link></header>
    <section className="hero"><p className="eyebrow">Administración</p><h1>Panel en preparación.</h1>
      <p className="lead">El acceso se habilitará al configurar Clerk y registrar al personal autorizado en la tabla admin_users.</p>
    </section></main>
}
