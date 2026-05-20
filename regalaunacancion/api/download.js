// ═══════════════════════════════════════════════════════════════
//  /api/download — Descarga MP3 final
// ═══════════════════════════════════════════════════════════════

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const { id, url } = req.query;

  if (url) {
    try {
      const audioRes = await fetch(decodeURIComponent(url));
      if (!audioRes.ok) return res.status(500).json({ error: "Error descargando audio" });

      const buffer = await audioRes.arrayBuffer();
      const filename = `cancion-${id || "song"}.mp3`;

      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.setHeader("Content-Length", buffer.byteLength);
      res.setHeader("Cache-Control", "private, max-age=3600");

      return res.status(200).send(Buffer.from(buffer));
    } catch (err) {
      console.error("Error descargando URL directa:", err);
      return res.status(500).json({ error: err.message });
    }
  }

  if (!id) return res.status(400).json({ error: "ID o URL requerido" });

  return res.status(400).json({
    error: "Por favor proporcione la URL directa del audio en el parámetro 'url'"
  });
}
