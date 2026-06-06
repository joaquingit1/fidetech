import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim().slice(0, 2000) : "";
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

    if (!prompt) {
      return NextResponse.json({ error: "Escribí una consulta para generar el reporte." }, { status: 400 });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Missing Supabase server environment for AI reports");
      return NextResponse.json({ error: "El servicio de reportes no está configurado." }, { status: 500 });
    }

    const response = await fetch(`${supabaseUrl}/functions/v1/ai-reports`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
      },
      body: JSON.stringify({ prompt, history }),
      cache: "no-store",
      signal: AbortSignal.timeout(65000),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const error = typeof payload?.error === "string"
        ? payload.error
        : "No se pudo generar el reporte.";
      return NextResponse.json({ error }, { status: response.status });
    }

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("AI reports proxy error", error);
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      { error: timedOut
        ? "El reporte tardó demasiado. Intentá nuevamente."
        : "No se pudo generar el reporte." },
      { status: timedOut ? 504 : 500 },
    );
  }
}
