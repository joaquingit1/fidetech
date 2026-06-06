export const dynamic = "force-dynamic";

export default function LoginPage({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  const next = searchParams.next ?? "/dashboard";
  const error = searchParams.error;
  return (
    <main className="min-h-screen grid place-items-center bg-bg px-4">
      <div className="w-full max-w-sm bg-surface border border-line rounded-xl2 shadow-card p-7">
        <div className="flex items-center gap-2.5 mb-7">
          <div className="w-8 h-8 rounded-md bg-ink text-white grid place-items-center font-bold text-sm">F</div>
          <div className="leading-tight">
            <div className="font-semibold text-ink">Fidetech</div>
            <div className="text-2xs text-ink-subtle">Impact tracking</div>
          </div>
        </div>
        <h1 className="text-lg font-semibold text-ink">Iniciar sesión</h1>
        <p className="text-xs text-ink-muted mt-1 mb-6">Ingresá la contraseña que te compartió el equipo.</p>
        <form action="/api/login" method="post" className="space-y-3">
          <input type="hidden" name="next" value={next} />
          <label className="block">
            <span className="block text-2xs font-medium text-ink-muted uppercase tracking-wider mb-1.5">Contraseña</span>
            <input
              name="password"
              type="password"
              autoFocus
              className="w-full rounded-lg border border-line bg-bg focus:bg-surface px-3 py-2 outline-none focus:border-ink-muted text-sm transition"
              placeholder="••••••••"
            />
          </label>
          {error && (
            <div className="text-2xs text-rose-500 bg-rose-500/5 border border-rose-500/10 rounded-md px-2.5 py-1.5">
              Contraseña incorrecta.
            </div>
          )}
          <button className="w-full bg-ink hover:bg-ink/90 text-white text-sm font-medium py-2 rounded-lg transition">
            Entrar
          </button>
        </form>
        <div className="mt-6 text-2xs text-ink-subtle text-center">
          ¿Sos parte del equipo? Pedile la contraseña a un administrador.
        </div>
      </div>
    </main>
  );
}
