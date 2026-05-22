// ═══════════════════════════════════════════════════════════════
//  /api/notify — Notificaciones por email (Resend)
// ═══════════════════════════════════════════════════════════════

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "RESEND_API_KEY no configurada" });

  const fromEmail = process.env.FROM_EMAIL || "onboarding@resend.dev";

  try {
    const { tipo, email, titulo, link } = req.body;
    if (!tipo || !email) return res.status(400).json({ error: "tipo y email requeridos" });

    let subject, html;

    switch (tipo) {
      case "demos_listos":
        subject = `🎵 Tu canción "${titulo}" está lista para escuchar`;
        html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0F0B1F;color:#F5F0FF;padding:30px;">
            <div style="text-align:center;font-size:48px;margin-bottom:10px;">🎵</div>
            <h1 style="color:#B794F6;text-align:center;font-size:28px;margin-bottom:20px;">Tu canción está lista</h1>
            <p style="font-size:16px;line-height:1.6;">Hola,</p>
            <p style="font-size:16px;line-height:1.6;">Tu canción <strong style="color:#B794F6;">"${titulo}"</strong> ya está lista para que la escuches.</p>
            <div style="text-align:center;margin:30px 0;">
              <a href="${link}" style="background:linear-gradient(135deg,#B794F6,#EC4899);color:white;padding:14px 32px;border-radius:100px;text-decoration:none;font-weight:700;display:inline-block;">🎧 ESCUCHAR MI CANCIÓN</a>
            </div>
            <p style="font-size:14px;color:#9080C0;text-align:center;">El enlace está activo por 24 horas. Primero escuchas, luego decides.</p>
            <hr style="border:none;border-top:1px solid #2A2240;margin:30px 0;">
            <p style="text-align:center;color:#B794F6;font-style:italic;">"Una dedicatoria que jamás olvidará."</p>
          </div>
        `;
        break;

      case "inicio_generacion":
        subject = `🎵 Estamos creando tu canción "${titulo}"`;
        html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0F0B1F;color:#F5F0FF;padding:30px;">
            <div style="text-align:center;font-size:48px;margin-bottom:10px;">⏳</div>
            <h1 style="color:#B794F6;text-align:center;font-size:24px;margin-bottom:20px;">Estamos creando tu canción</h1>
            <p style="font-size:16px;line-height:1.6;">Tu canción <strong style="color:#B794F6;">"${titulo}"</strong> está en producción.</p>
            <p style="font-size:16px;line-height:1.6;">Te avisaremos por este mismo correo cuando esté lista (en 1-3 minutos).</p>
          </div>
        `;
        break;

      default:
        return res.status(400).json({ error: "tipo no reconocido" });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: `Regala Una Canción <${fromEmail}>`,
        to: [email],
        subject,
        html,
      })
    });

    if (!response.ok) {
      const errData = await response.json();
      console.error("Resend error:", errData);
      return res.status(response.status).json({ error: "Error mandando email", detalle: errData });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Error en /api/notify:", err);
    return res.status(500).json({ error: err.message });
  }
}
