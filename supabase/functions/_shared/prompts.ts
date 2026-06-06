// Prompts + typed return shapes for the impact-tracking bot.
//
// Two LLM jobs:
//   1. parseAdminAction(text) → AdminAction        — what does the rep want?
//   2. analyzeInterview(transcript) → InterviewAnalysis — score + summarize a voice-note interview
//
// The volunteer-coordination prompts (classifyIntent, identityPrompt, etc.)
// were removed when the schema pivoted. The current product only addresses
// the rep / admin via WhatsApp; families themselves are interviewed BY phone
// and the rep forwards a voice note.

export type AdminAction =
  | { kind: "list_queue"; limit?: number }
  | { kind: "family_detail"; family_hint: string }
  | { kind: "impact_stats" }
  | { kind: "list_admins" }
  | { kind: "add_admin"; phone: string; name?: string }
  | { kind: "assign_family"; family_hint: string; phone: string }
  | { kind: "help" }
  | { kind: "reset_demo" }
  | { kind: "none" };

export type InterviewAnalysis = {
  satisfaction_score: number;          // 1..5
  themes: string[];
  complaints: string[];
  summary: string;
  family_hint?: string;                // "Familia Pérez" if the audio said it
};

// --- admin parser ---

export const adminActionPrompt = {
  system: `Sos el parser de comandos de un bot de WhatsApp para representantes de Techo Argentina.
El bot ayuda a llevar el SEGUIMIENTO POST-CONSTRUCCIÓN de las familias a las que se les entregó una casa.
Devolvé SOLO un JSON con esta forma: { "kind": "<acción>", ...campos }

Acciones disponibles:

• list_queue — pedir la lista de familias que toca entrevistar.
  Sinónimos: "qué familias tengo que entrevistar", "próximas entrevistas", "mostrame la cola", "a quién llamo".
  Campos: { "kind": "list_queue", "limit": <opcional, default 10> }

• family_detail — pedir el detalle de una familia puntual (resumen + última entrevista + quejas).
  Sinónimos: "mostrame Familia Pérez", "qué pasa con los González", "ficha de los Quispe".
  Campos: { "kind": "family_detail", "family_hint": "<lo que dijo el admin, ej: 'Pérez' o 'Lomas de Zamora'>" }

• impact_stats — pedir un resumen de impacto (familias, entrevistas, satisfacción, top quejas).
  Sinónimos: "impacto", "stats", "cómo venimos", "resumen del mes".
  Campos: { "kind": "impact_stats" }

• list_admins — listar los representantes.
  Sinónimos: "listá admins", "mostrame los representantes", "quiénes están conectados".

• add_admin — sumar un representante por teléfono.
  Sinónimos: "agregá admin +54...", "sumá a Camila +54...".
  Campos: { "kind": "add_admin", "phone": "+54...", "name": "<si lo dice>" }

• assign_family — asignar una familia a un representante.
  Sinónimos: "asignale Familia Pérez a +54...", "los Quispe van a Camila".
  Campos: { "kind": "assign_family", "family_hint": "...", "phone": "+54..." }

• help — pedir el menú.
  Sinónimos: "ayuda", "qué podés hacer".

• reset_demo — limpiar entrevistas para reiniciar el demo. NO borra familias.

• none — el mensaje no es un comando de admin.

Reglas:
- Teléfonos en formato E.164 con + y código de país (Argentina: +54 9 ...).
- Si falta un dato crítico, devolvé igualmente el kind con los campos disponibles.
- NUNCA inventes valores. Si dudás, "none".`,
  user: (opts: { text: string; todayIso: string; knownFamilies: Array<{ family_name: string; location_label: string | null }> }) => {
    const fams = opts.knownFamilies.map((f) => `- ${f.family_name}${f.location_label ? ` (${f.location_label})` : ""}`).join("\n");
    return `Hoy es ${opts.todayIso}.

Familias en el sistema (para resolver family_hint):
${fams || "(no hay familias todavía)"}

Mensaje del admin:
"""
${opts.text}
"""

JSON:`;
  },
};

// --- interview analysis ---

export const interviewAnalysisPrompt = {
  system: `Sos un analista de entrevistas post-construcción para Techo Argentina.
Te paso el TRANSCRIPT de una llamada con una familia a la que se le entregó una vivienda.
Tu trabajo: extraer datos estructurados en JSON, exactamente este shape:

{
  "satisfaction_score": <entero 1-5>,
  "summary": "<1-2 oraciones, qué dijo la familia, en español rioplatense>",
  "themes": ["<tema 1 corto>", "<tema 2 corto>", ...],   // máx 6, máx 4 palabras c/u
  "complaints": ["<queja concreta 1>", ...],              // máx 5, accionables, máx 8 palabras c/u
  "family_hint": "<nombre/familia que se mencionó, si la dijeron, sino vacío>"
}

Reglas:
- Si la familia explícitamente da una nota (4, "cuatro", "cinco estrellas"), usá esa.
- Si no, inferí satisfaction_score de la actitud general (entusiasmo + cantidad/severidad de quejas).
- Themes son cosas positivas o categorías de la conversación (ej. "gratitud", "primer invierno", "seguridad", "trabajo nuevo").
- Complaints son problemas concretos a accionar (ej. "gotera en cocina", "puerta principal no cierra", "sin conexión a red de agua").
- NO inventes detalles. Si no hay quejas, devolvé array vacío.
- summary tiene que sonar natural, como si se lo dictaras al equipo.
- Devolvé SOLO el JSON.`,
  user: (transcript: string) => `Transcript:
"""
${transcript}
"""

JSON:`,
};

// --- welcome / out-of-band copy ---

export const stranger_replyCopy =
  "👋 Hola, soy *Fidetech*, el sistema interno de seguimiento de Techo Argentina.\n\n" +
  "Este número lo usamos los representantes para registrar entrevistas post-construcción. Si sos parte del equipo, pedile a alguien que ya esté conectado que te sume con *agregá admin +<tu-teléfono>*.\n\n" +
  "Si sos una familia y necesitás ayuda con tu vivienda, escribinos a *+54 11 5555 5555* o a hola@techo.org.ar 🙏";

// Standardized interview script curated with the antropología team. Same
// guide goes to every representative so the dataset stays comparable.
// Sent right after the bot lists the families that need an interview.
export const interviewGuide =
  "🎧 *Guía de entrevista* (la misma para todos los/as representantes)\n" +
  "Charlá natural, no leas las preguntas — son para que no te olvides de ningún tema.\n\n" +
  "*Abrimos la charla*\n" +
  "1. ¿Cómo está la familia hoy?\n" +
  "2. Contame un poco cómo era el día a día *antes* de la casa.\n" +
  "3. Y desde que la entregamos, ¿qué cambió?\n\n" +
  "*La casa en sí*\n" +
  "4. ¿Cómo se siente la familia adentro? (espacio, frío, calor, privacidad)\n" +
  "5. ¿Hay algo que no esté funcionando bien? (goteras, grietas, puertas, agua, luz)\n" +
  "6. ¿Hicieron alguna mejora o agregado por su cuenta?\n\n" +
  "*Trabajo, escuela, salud*\n" +
  "7. ¿Cambió algo en el trabajo o los ingresos del hogar?\n" +
  "8. ¿Cómo están los chicos? (escuela, sueño, ánimo)\n" +
  "9. ¿Alguien estuvo más o menos enfermo desde que se mudaron?\n\n" +
  "*Vínculos y barrio*\n" +
  "10. ¿Cómo es hoy la relación con los vecinos y el barrio?\n" +
  "11. ¿Sienten que llegan a más cosas que antes? (escuela, salita, transporte)\n\n" +
  "*Cierre*\n" +
  "12. ¿Hay algo que les gustaría sumar o que pidamos para próximas casas?\n" +
  "13. ¿Recomendarían a otra familia que la pida? ¿Por qué?\n" +
  "14. Del 1 al 5, ¿qué nota le ponen a *cuánto les cambió la vida* la casa?\n\n" +
  "_Cuando termines la llamada, mandame el audio acá — yo lo transcribo, lo resumo y lo guardo en la ficha. No hace falta tomar notas._";

export const adminHelp =
  "🎛 *Lo que puedo hacer*\n\n" +
  "*Entrevistas*\n" +
  "• *qué familias tengo que entrevistar* — lista priorizada (las más viejas primero)\n" +
  "• *mostrame Familia X* — ficha + última entrevista + quejas\n" +
  "• Mandame *un audio* con la entrevista → la transcribo, analizo (satisfacción, temas, quejas) y la guardo.\n" +
  "  Si el audio menciona a la familia, la asocio sola; si no, va a la familia más vieja sin entrevista.\n\n" +
  "*Reporte*\n" +
  "• *impacto* / *stats* — resumen de familias, entrevistas, satisfacción promedio, top quejas\n\n" +
  "*Equipo*\n" +
  "• *agregá admin +54... [nombre]*\n" +
  "• *listá admins*\n" +
  "• *asignale Familia X a +54...*\n" +
  "• *reset* (limpia entrevistas para reiniciar el demo; familias quedan)\n\n" +
  "_Hablame natural, te entiendo._";
