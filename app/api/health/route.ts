import { safeEqual } from "@/lib/auth";
import { db } from "@/lib/db";
import { completeChat, providerInfo } from "@/lib/mistral";
import { runTool } from "@/lib/tools";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Diagnóstico: /api/health?key=<JARVIS_ACCESS_KEY>[&ping=1][&tools=1&q=consulta][&vision=1] */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const access = process.env.JARVIS_ACCESS_KEY;
  if (access && !safeEqual(url.searchParams.get("key") ?? "", access)) {
    return Response.json({ ok: true }); // sin clave: no revela nada
  }

  const result: Record<string, unknown> = { ...providerInfo(), database: "sin configurar" };

  if (process.env.DATABASE_URL) {
    try {
      const sql = await db();
      await sql`SELECT 1`;
      result.database = "ok";
    } catch (err: any) {
      result.database = `error: ${err?.message}`;
    }
  }

  if (url.searchParams.get("ping") === "1") {
    try {
      const t = Date.now();
      result.reply = await completeChat([{ role: "user", content: "Responde solo: 'Sistemas en línea.'" }], 30);
      result.latency_ms = Date.now() - t;
    } catch (err: any) {
      result.model_error = err?.message;
    }
  }
  if (url.searchParams.get("vision") === "1") {
    try {
      const png = await fetch(new URL("/icon-192.png", url.origin)).then((r) => r.arrayBuffer());
      const dataUrl = `data:image/png;base64,${Buffer.from(png).toString("base64")}`;
      result.vision = await completeChat(
        [
          {
            role: "user",
            content: [
              { type: "text", text: "Describe esta imagen en una frase corta en español." },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
        80,
      );
    } catch (err: any) {
      result.vision_error = err?.message;
    }
  }

  if (url.searchParams.get("tools") === "1") {
    const summarize = (raw: string) => {
      try {
        const j = JSON.parse(raw);
        if (j.error) return `error: ${j.error}${j.attempts ? ` [${j.attempts.join(", ")}]` : ""}`;
        if (j.results) return `${j.source}: ${j.results.length} resultados · ${j.results[0]?.title} [${(j.attempts ?? []).join(", ")}]`;
        if (j.actual) return `${j.lugar}: ${j.actual.temperatura_c} °C, ${j.actual.estado}`;
        return raw.slice(0, 120);
      } catch {
        return raw.slice(0, 120);
      }
    };
    const [search, weather] = await Promise.all([
      runTool("web_search", JSON.stringify({ query: url.searchParams.get("q") || "Vercel Next.js" })),
      runTool("get_weather", JSON.stringify({ city: "Madrid" })),
    ]);
    result.web_search = summarize(search);
    result.get_weather = summarize(weather);
  }

  return Response.json(result);
}
