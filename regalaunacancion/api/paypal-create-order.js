// ═══════════════════════════════════════════════════════════════
//  /api/paypal-create-order — Crear orden de PayPal
//  Regala Una Canción — MXN
// ═══════════════════════════════════════════════════════════════

const PRECIOS = {
  sencillo: { amount: "249.00", label: "Regala Una Canción - 1 Versión" },
  doble:    { amount: "349.00", label: "Regala Una Canción - 2 Versiones" },
};

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const mode = process.env.PAYPAL_MODE || "live";

  if (!clientId || !clientSecret) {
    throw new Error("PAYPAL_CLIENT_ID o PAYPAL_CLIENT_SECRET no configurados");
  }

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
    const errText = await response.text();
    throw new Error(`PayPal auth failed: ${response.status} - ${errText}`);
  }

  const data = await response.json();
  return { token: data.access_token, baseUrl };
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { planId, email, protagonista, titulo, audioIds } = req.body;

    if (!planId || !PRECIOS[planId]) {
      return res.status(400).json({ error: "Plan inválido" });
    }
    if (!email) {
      return res.status(400).json({ error: "Email requerido" });
    }

    const plan = PRECIOS[planId];
    const { token, baseUrl } = await getPayPalAccessToken();

    const siteUrl = process.env.SITE_URL || "https://regalaunacancion.ai";

    const orderBody = {
      intent: "CAPTURE",
      purchase_units: [{
        reference_id: `cancion_${Date.now()}`,
        description: plan.label,
        custom_id: JSON.stringify({
          email,
          protagonista: (protagonista || "").substring(0, 100),
          titulo: (titulo || "").substring(0, 100),
          audioIds: audioIds || [],
          planId,
        }).substring(0, 127),
        amount: {
          currency_code: "MXN",
          value: plan.amount,
          breakdown: {
            item_total: { currency_code: "MXN", value: plan.amount }
          }
        },
        items: [{
          name: plan.label,
          quantity: "1",
          unit_amount: { currency_code: "MXN", value: plan.amount },
          category: "DIGITAL_GOODS",
        }]
      }],
      application_context: {
        brand_name: "Regala Una Canción",
        locale: "es-MX",
        landing_page: "NO_PREFERENCE",
        user_action: "PAY_NOW",
        return_url: `${siteUrl}/?screen=success`,
        cancel_url: `${siteUrl}/?screen=cancel`,
        shipping_preference: "NO_SHIPPING",
      },
      payer: { email_address: email }
    };

    console.log("💰 Creando orden PayPal:", { planId, amount: plan.amount, email });

    const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": `cancion-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      },
      body: JSON.stringify(orderBody),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ PayPal create order error:", data);
      return res.status(response.status).json({
        error: "Error creando orden de PayPal",
        detalle: data.message || data.error || JSON.stringify(data),
      });
    }

    console.log("✅ Orden PayPal creada:", data.id);

    return res.status(200).json({
      orderId: data.id,
      status: data.status,
    });
  } catch (err) {
    console.error("❌ Error en /api/paypal-create-order:", err);
    return res.status(500).json({ error: err.message });
  }
}
