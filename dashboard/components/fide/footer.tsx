const links = [
  { label: "Producto", href: "#producto" },
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "Impacto", href: "#impacto" },
  { label: "Contacto", href: "#demo" },
]

export function Footer() {
  return (
    <footer className="border-t border-border px-4 py-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest text-lime font-extrabold">
                F
              </span>
              <span className="text-lg font-extrabold tracking-tight text-forest">FIDE</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Inteligencia de impacto para organizaciones sociales.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="text-sm font-medium text-foreground/70 transition-colors hover:text-forest"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-12 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">© 2026 FIDE. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  )
}
