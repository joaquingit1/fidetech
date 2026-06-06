import { env } from "./env.ts";

const endpoint = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export class ReportLlmError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

export async function generateGroundedReport(system: string, user: string): Promise<string> {
  const apiKey = env.GEMINI_API_KEY();
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 2200,
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 },
    },
  });

  const models = [env.GEMINI_MODEL(), env.GEMINI_FALLBACK_MODEL()].filter(Boolean);
  let lastError: ReportLlmError | null = null;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(endpoint(model), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey,
        },
        body,
      });

      if (response.ok) {
        const json = await response.json();
        return json?.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text ?? "")
          .join("") ?? "";
      }

      const errorBody = await response.text();
      lastError = new ReportLlmError(
        `Gemini ${model} ${response.status}: ${errorBody.slice(0, 400)}`,
        response.status,
      );

      if (response.status === 429 && attempt === 0) {
        const match = errorBody.match(/retry in (\d+(?:\.\d+)?)s/i);
        const waitMs = Math.min(4000, match ? Math.ceil(Number(match[1]) * 1000) : 1500);
        await new Promise((resolve) => setTimeout(resolve, waitMs));
        continue;
      }
      break;
    }
  }

  throw lastError ?? new ReportLlmError("Gemini report generation failed");
}
