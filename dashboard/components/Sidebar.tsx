"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BarChart3,
  Sparkles,
  Settings,
  LifeBuoy,
} from "lucide-react";

type Item = { label: string; icon: any; href: string };
type Section = { title: string; items: Item[] };

const sections: Section[] = [
  {
    title: "Seguimiento",
    items: [
      { label: "Familias",         icon: Home,          href: "/dashboard" },
    ],
  },
  {
    title: "Análisis",
    items: [
      { label: "Reportes IA",      icon: Sparkles,      href: "/reportes-ia" },
      { label: "Reportes",         icon: BarChart3,     href: "/reportes" },
    ],
  },
  {
    title: "General",
    items: [
      { label: "Configuración",    icon: Settings,      href: "/configuracion" },
      { label: "Ayuda",            icon: LifeBuoy,      href: "/ayuda" },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col w-[220px] bg-sidebar-bg border-r border-sidebar-divider sticky top-0 h-screen">
      <div className="px-5 pt-5 pb-4 flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-ink text-white grid place-items-center font-semibold text-sm">F</div>
        <div className="font-semibold text-ink tracking-tight">Fidetech</div>
      </div>

      <nav className="flex-1 px-3 overflow-y-auto">
        {sections.map((sec) => (
          <div key={sec.title} className="mb-5">
            <div className="px-3 pt-1 pb-2 text-2xs uppercase tracking-wider text-ink-subtle font-semibold">
              {sec.title}
            </div>
            <ul className="space-y-0.5">
              {sec.items.map((it) => {
                const Icon = it.icon;
                const active = pathname === it.href;
                return (
                  <li key={it.label}>
                    <Link
                      href={it.href}
                      className={
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition " +
                        (active
                          ? "bg-sidebar-active text-sidebar-activeText font-medium"
                          : "text-ink-muted hover:bg-sidebar-hover hover:text-ink")
                      }
                    >
                      <Icon size={16} strokeWidth={1.75} className="shrink-0" />
                      <span className="flex-1">{it.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-sidebar-divider">
        <div className="text-xs font-medium text-ink">Equipo Techo</div>
        <div className="text-2xs text-ink-subtle mt-0.5">Hackathon edition</div>
      </div>
    </aside>
  );
}
