// ═══════════════════════════════════════════════════════════════
//  /api/suno-status — Verifica si las canciones ya están listas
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
    const { taskIds } = req.body;
    if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
      return res.status(400).json({ error: "taskIds requerido (array no vacío)" });
    }

    const taskId = taskIds[0];

    const r = await fetch("https://api.apiframe.pro/fetch", {
      method: "POST",
      headers: {
        "Authorization": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ task_id: taskId })
    });

    const contentType = r.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const textResponse = await r.text();
      console.error("Apiframe non-JSON:", textResponse.substring(0, 500));
      return res.status(500).json({ error: "Apiframe respuesta inválida" });
    }

    const data = await r.json();

    if (!r.ok) {
      console.error("Apiframe error:", data);
      return res.status(r.status).json({ error: "Error consultando estado", detalle: data });
    }

    const status = data.status;
    const ready = status === "finished" && Array.isArray(data.songs) && data.songs.length > 0;

    const audios = ready
      ? data.songs
          .filter(s => s.audio_url)
          .map(s => ({
            id: s.song_id,
            url: s.audio_url,
            videoUrl: s.video_url || null,
            imageUrl: s.image_url || null,
            title: s.title || data.title || "Tu Canción",
            duration: s.duration || null,
            lyrics: s.lyrics || null,
          }))
      : [];

    return res.status(200).json({
      ready: ready && audios.length > 0,
      status,
      percentage: data.percentage || 0,
      audios,
    });
  } catch (err) {
    console.error("Error en /api/suno-status:", err);
    return res.status(500).json({ error: err.message });
  }
}
