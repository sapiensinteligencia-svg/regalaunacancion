// ═══════════════════════════════════════════════════════════════
//  /api/paypal-webhook — Webhook de PayPal
// ═══════════════════════════════════════════════════════════════

export const config = {
  api: { bodyParser: false },
};

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", chunk => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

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

  const data = await response.json();
  return { token: data.access_token, baseUrl };
}

async function verifyWebhookSignature(headers, body, webhookId) {
  const { token, baseUrl } = await getPayPalAccessToken();

  const verifyBody = {
    auth_algo: headers["paypal-auth-algo"],
    cert_url: headers["paypal-cert-url"],
    transmission_id: headers["paypal-transmission-id"],
    transmission_sig: headers["paypal-transmission-sig"],
    transmission_time: headers["paypal-transmission-time"],
    webhook_id: webhookId,
    webhook_event: JSON.parse(body),
  };

  const response = await fetch(`${baseUrl}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(verifyBody),
  });

  const data = await response.json();
  return data.verification_status === "SUCCESS";
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  try {
    const rawBody = await getRawBody(req);
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;

    if (webhookId) {
      const isValid = await verifyWebhookSignature(req.headers, rawBody, webhookId);
      if (!isValid) {
        console.error("❌ Webhook signature inválida");
        return res.status(401).json({ error: "Invalid signature" });
      }
    } else {
      console.warn("⚠️ PAYPAL_WEBHOOK_ID no configurado — saltando verificación");
    }

    const event = JSON.parse(rawBody);
    console.log("📩 PayPal webhook recibido:", event.event_type, event.id);

    switch (event.event_type) {
      case "CHECKOUT.ORDER.APPROVED":
        console.log("✅ Orden aprobada:", event.resource?.id);
        break;
      case "PAYMENT.CAPTURE.COMPLETED":
        console.log("✅ Pago capturado:", event.resource?.id);
        break;
      case "PAYMENT.CAPTURE.DENIED":
      case "PAYMENT.CAPTURE.REFUNDED":
        console.log("⚠️ Pago denegado/reembolsado:", event.resource?.id);
        break;
      default:
        console.log("ℹ️ Evento ignorado:", event.event_type);
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("❌ Error en /api/paypal-webhook:", err);
    return res.status(500).json({ error: err.message });
  }
}
