// ═══════════════════════════════════════════════════════════════
//  /api/paypal-capture-order — Captura el pago + envía emails
//  Regala Una Canción
// ═══════════════════════════════════════════════════════════════

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const mode = process.env.PAYPAL_MODE || "live";

  const baseUrl = mode === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    throw new Error(`PayPal auth failed: ${response.status}`);
  }

  const data = await response.json();
  return { token: data.access_token, baseUrl };
}

async function enviarEmails(datosOrden) {
  const { email, protagonista, titulo, audioIds, planId, amount } = datosOrden;
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.FROM_EMAIL || "onboarding@resend.dev";
  const notifyEmail = process.env.NOTIFY_EMAIL || "felipe.orona@gmail.com";
  const siteUrl = process.env.SITE_URL || "https://regalaunacancion.ai";

  if (!resendApiKey) {
    console.warn("⚠️ RESEND_API_KEY no configurada — no se envían emails");
    return;
  }

  const linksDescargas = (audioIds || []).map((id, idx) =>
    `Versión ${idx + 1}: ${siteUrl}/api/download?id=${id}`
  ).join("\n");

  // ───────── Email para el cliente ─────────
  const emailCliente = {
    from: `Regala Una Canción <${fromEmail}>`,
    to: [email],
    subject: `💜 Tu canción "${titulo}" ya está lista`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0F0B1F;color:#F5F0FF;padding:30px;">
        <div style="text-align:center;font-size:48px;margin-bottom:10px;">💜</div>
        <h1 style="background:linear-gradient(135deg,#B794F6,#EC4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;color:#B794F6;text-align:center;font-size:32px;margin-bottom:20px;">¡Tu canción está lista!</h1>
        <p style="font-size:16px;line-height:1.6;">Hola,</p>
        <p style="font-size:16px;line-height:1.6;">Tu canción <strong style="color:#B794F6;">"${titulo}"</strong> ha sido procesada exitosamente. Pago confirmado por PayPal.</p>
        <div style="background:#1A1530;padding:20px;border-radius:12px;margin:20px 0;border:1px solid #B794F6;">
          <h3 style="color:#B794F6;margin-top:0;">📥 Tus archivos para descargar:</h3>
          <pre style="color:#F5F0FF;white-space:pre-wrap;font-family:Arial,sans-serif;">${linksDescargas}</pre>
        </div>
        <p style="font-size:14px;color:#9080C0;">Si tienes problemas con la descarga, responde a este email o escríbenos al WhatsApp: +52 618 294 7048</p>
        <hr style="border:none;border-top:1px solid #2A2240;margin:30px 0;">
        <p style="text-align:center;color:#B794F6;font-style:italic;">"Una dedicatoria que jamás olvidará."</p>
        <p style="text-align:center;color:#6B5B95;font-size:12px;">Regala Una Canción · Sapiens Inteligencia Creativa</p>
      </div>
    `,
  };

  // ───────── Email para el admin (Felipe) ─────────
  const emailAdmin = {
    from: `Notificaciones <${fromEmail}>`,
    to: [notifyEmail],
    subject: `💰 NUEVA VENTA RUC - ${planId === "doble" ? "$349" : "$249"} MXN - "${titulo}"`,
    html: `
      <div style="font-family:Arial,sans-serif;padding:20px;">
        <h2>💜 Nueva venta procesada — Regala Una Canción</h2>
        <table style="border-collapse:collapse;width:100%;">
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Cliente:</strong></td><td style="padding:8px;border:1px solid #ddd;">${email}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Nombre:</strong></td><td style="padding:8px;border:1px solid #ddd;">${protagonista}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Título canción:</strong></td><td style="padding:8px;border:1px solid #ddd;">${titulo}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Plan:</strong></td><td style="padding:8px;border:1px solid #ddd;">${planId}</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Monto:</strong></td><td style="padding:8px;border:1px solid #ddd;">${amount} MXN</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Procesador:</strong></td><td style="padding:8px;border:1px solid #ddd;">PayPal</td></tr>
          <tr><td style="padding:8px;border:1px solid #ddd;"><strong>Marca:</strong></td><td style="padding:8px;border:1px solid #ddd;">Regala Una Canción</td></tr>
        </table>
      </div>
    `,
  };

  try {
    await Promise.all([
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(emailCliente),
      }),
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(emailAdmin),
      }),
    ]);
    console.log("✅ Emails enviados");
  } catch (e) {
    console.error("❌ Error enviando emails:", e);
  }
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "orderId requerido" });

    const { token, baseUrl } = await getPayPalAccessToken();

    console.log("💰 Capturando orden PayPal:", orderId);

    const captureRes = await fetch(`${baseUrl}/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const captureData = await captureRes.json();

    if (!captureRes.ok) {
      console.error("❌ PayPal capture error:", captureData);
      return res.status(captureRes.status).json({
        error: "Error capturando pago",
        detalle: captureData.message || JSON.stringify(captureData),
      });
    }

    const purchaseUnit = captureData.purchase_units?.[0];
    let datosOrden = {};
    try {
      const customId = purchaseUnit?.payments?.captures?.[0]?.custom_id || purchaseUnit?.custom_id;
      if (customId) datosOrden = JSON.parse(customId);
    } catch (e) {
      console.warn("⚠️ No se pudo parsear custom_id:", e);
    }

    const amount = purchaseUnit?.payments?.captures?.[0]?.amount?.value || "0.00";
    datosOrden.amount = amount;

    console.log("✅ Pago capturado:", { orderId, amount, datosOrden });

    enviarEmails(datosOrden).catch(e => console.error("Email error:", e));

    return res.status(200).json({
      success: true,
      orderId: captureData.id,
      status: captureData.status,
      payer: captureData.payer,
      amount,
      datosOrden,
    });
  } catch (err) {
    console.error("❌ Error en /api/paypal-capture-order:", err);
    return res.status(500).json({ error: err.message });
  }
}
