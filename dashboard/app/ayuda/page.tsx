import Sidebar from "@/components/Sidebar";
import TopBar, { PageHeader } from "@/components/TopBar";

export default function HelpPage() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <TopBar />
        <div className="px-8 py-6 space-y-5">
          <PageHeader title="Ayuda" subtitle="Cómo usar Fidetech vía WhatsApp." />
          <div className="bg-surface border border-line rounded-xl2 p-6 space-y-4 max-w-2xl">
            <Section title="WhatsApp">
              <p>Mandá un mensaje al bot: <span className="font-mono text-ink">+1 202 490 7916</span>.</p>
              <p>Algunos comandos:</p>
              <ul className="text-xs text-ink-muted list-disc pl-5 space-y-1">
                <li><em>qué familias tengo que entrevistar</em> — devuelve la cola priorizada.</li>
                <li><em>mostrame Familia X</em> — ficha + última entrevista + quejas.</li>
                <li><em>impacto</em> / <em>stats</em> — resumen de impacto.</li>
                <li><em>Audio de WhatsApp</em> — el bot lo transcribe, analiza y guarda como entrevista.</li>
              </ul>
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-ink-subtle font-semibold mb-2">{title}</div>
      <div className="text-sm text-ink space-y-2">{children}</div>
    </div>
  );
}
