import Sidebar from "@/components/Sidebar";
import TopBar, { PageHeader } from "@/components/TopBar";

export default function ConfigPage() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <TopBar />
        <div className="px-8 py-6 space-y-5">
          <PageHeader title="Configuración" subtitle="Esta sección estará disponible más adelante." />
          <div className="bg-surface border border-line rounded-xl2 p-8 text-center">
            <div className="text-sm text-ink-muted">Próximamente: gestión de representantes, plantillas de entrevista, integraciones.</div>
          </div>
        </div>
      </main>
    </div>
  );
}
