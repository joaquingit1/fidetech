import Sidebar from "@/components/Sidebar";
import TopBar, { PageHeader } from "@/components/TopBar";
import AIReportsChat from "@/components/AIReportsChat";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function AIReportsPage() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <TopBar />
        <div className="px-8 py-6 space-y-5">
          <PageHeader
            title="Reportes IA"
            subtitle="Generá análisis, tablas y gráficos interactivos usando los datos reales de seguimiento."
          />
          <AIReportsChat />
        </div>
      </main>
    </div>
  );
}
