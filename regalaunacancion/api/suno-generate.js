// ═══════════════════════════════════════════════════════════════
//  /api/suno-generate — Genera audio con Apiframe Suno
//  Modelo chirp-v4, soporta los 5 géneros
// ═══════════════════════════════════════════════════════════════

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.APIFRAME_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "APIFRAME_API_KEY no configurada" });

  try {
    const { titulo, letra, sunoStyle } = req.body;
    if (!titulo || !letra) {
      return res.status(400).json({ error: "Faltan campos requeridos: titulo y letra" });
    }

    const requestBody = {
      lyrics: letra,
      title: titulo,
      tags: sunoStyle || "balada romántica latina en español, emotional",
      model: "chirp-v4"
    };

    console.log("🎵 Llamando a Apiframe:", JSON.stringify({
      ...requestBody,
      lyrics: requestBody.lyrics.substring(0, 100) + "..."
    }));

    const response = await fetch("https://api.apiframe.pro/suno-imagine", {
      method: "POST",
      headers: {
        "Authorization": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody)
    });

    console.log("🎵 Apiframe status:", response.status);

    const contentType = response.headers.get("content-type") || "";
    let data;

    if (contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const textResponse = await response.text();
      console.error("❌ Apiframe non-JSON:", textResponse.substring(0, 500));
      return res.status(500).json({
        error: "Apiframe devolvió respuesta inválida"
      });
    }

    if (!response.ok) {
      console.error("❌ Apiframe error:", response.status, data);
      return res.status(response.status).json({
        error: "Error generando audio",
        detalle: data.error || data.errors || data.message || data
      });
    }

    if (!data.task_id) {
      console.error("❌ No task_id:", data);
      return res.status(500).json({
        error: "Apiframe no devolvió un task_id",
        detalle: data
      });
    }

    console.log("✅ Apiframe task_id:", data.task_id);

    return res.status(200).json({
      taskIds: [data.task_id],
      raw: data
    });
  } catch (err) {
    console.error("❌ Error en /api/suno-generate:", err);
    return res.status(500).json({ error: err.message });
  }
}
