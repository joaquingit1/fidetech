import type { Metadata } from "next";
import { Navbar } from "@/components/fide/navbar";
import { Hero } from "@/components/fide/hero";
import { Problem } from "@/components/fide/problem";
import { Solution } from "@/components/fide/solution";
import { Features } from "@/components/fide/features";
import { Dashboard } from "@/components/fide/dashboard";
import { Stories } from "@/components/fide/stories";
import { Benefits } from "@/components/fide/benefits";
import { FinalCta } from "@/components/fide/final-cta";
import { Footer } from "@/components/fide/footer";

export const metadata: Metadata = {
  title: "FIDE — Medí lo que pasa después",
  description:
    "FIDE es la plataforma de inteligencia de impacto para organizaciones sociales.",
};

export default function LandingPage() {
  return (
    <main className="fide-landing min-h-screen bg-background font-landing text-foreground">
      <Navbar />
      <Hero />
      <Problem />
      <Solution />
      <Features />
      <Dashboard />
      <Stories />
      <Benefits />
      <FinalCta />
      <Footer />
    </main>
  );
}
