# 💜 Regala Una Canción

Sitio web para crear canciones personalizadas con IA. Soporta 5 géneros musicales (Rock, Balada, Bachata, Mariachi, Corrido Pop).

---

## 🚀 INSTRUCCIONES DE MONTAJE

### 1. Instalar Node.js
Descargar e instalar desde https://nodejs.org (versión 18 o superior).

### 2. Descomprimir el proyecto
Descomprime este ZIP en una carpeta. Ejemplo: `C:\Users\AMD\Downloads\regalaunacancion\`

### 3. Abrir terminal en la carpeta
Abre CMD o PowerShell y navega a la carpeta:
```
cd C:\Users\AMD\Downloads\regalaunacancion
```

### 4. Instalar dependencias
```
npm install
```

### 5. Crear cuenta en Vercel
- Ir a https://vercel.com
- Login con GitHub o email
- Una vez en el dashboard, instalar Vercel CLI:
```
npm install -g vercel
```

### 6. Hacer login con Vercel CLI
```
vercel login
```

### 7. Vincular el proyecto a Vercel
```
vercel link
```
Crear nuevo proyecto cuando pregunte. Nómbralo `regalaunacancion`.

### 8. Configurar variables de entorno en Vercel
Ir a https://vercel.com/[tu-equipo]/regalaunacancion/settings/environment-variables

Agregar estas variables (Production and Preview):

| Variable | Valor | Sensitive |
|----------|-------|-----------|
| `ANTHROPIC_API_KEY` | `sk-ant-api03-...` | ✅ ON |
| `APIFRAME_API_KEY` | (tu API key Apiframe) | ✅ ON |
| `RESEND_API_KEY` | `re_...` | ✅ ON |
| `PAYPAL_CLIENT_ID` | (Client ID de PayPal) | ❌ OFF |
| `VITE_PAYPAL_CLIENT_ID` | (mismo Client ID — IMPORTANTE: NO Sensitive) | ❌ OFF |
| `PAYPAL_CLIENT_SECRET` | (Secret de PayPal) | ✅ ON |
| `PAYPAL_MODE` | `live` | ❌ OFF |
| `PAYPAL_WEBHOOK_ID` | (después de crear webhook) | ✅ ON |
| `FROM_EMAIL` | `contacto@regalaunacancion.ai` | ❌ OFF |
| `NOTIFY_EMAIL` | `felipe.orona@gmail.com` | ❌ OFF |
| `SITE_URL` | `https://regalaunacancion.ai` | ❌ OFF |
| `WHATSAPP_NUMBER` | `5216182947048` | ❌ OFF |

⚠️ **CRÍTICO:** `VITE_PAYPAL_CLIENT_ID` **NUNCA** debe estar Sensitive. Si Vercel te alerta, marca "Mark as Safe".

### 9. Desplegar a producción
```
vercel --prod
```

### 10. Conectar dominio `regalaunacancion.ai`
- En Vercel: Settings → Domains → Add → `regalaunacancion.ai`
- Vercel te dará los nameservers o registros DNS para configurar en GoDaddy
- En GoDaddy: Mi cuenta → Dominios → `regalaunacancion.ai` → DNS
- Configurar los registros A o CNAME que Vercel indique
- Esperar 5-30 minutos a que propague

### 11. Crear webhook de PayPal
- Ir a https://developer.paypal.com → Apps & Credentials → modo LIVE
- Entrar a la app
- Scroll hasta "Live Webhooks" → Add Webhook
- URL: `https://regalaunacancion.ai/api/paypal-webhook`
- Eventos: marcar SOLO estos 4:
  - `CHECKOUT.ORDER.APPROVED`
  - `PAYMENT.CAPTURE.COMPLETED`
  - `PAYMENT.CAPTURE.DENIED`
  - `PAYMENT.CAPTURE.REFUNDED`
- Save
- Copiar el Webhook ID generado
- Volver a Vercel y agregar variable `PAYPAL_WEBHOOK_ID` con ese valor
- Redesplegar: `vercel --prod --force`

### 12. Verificar dominio en Resend
- Ir a https://resend.com → Domains → Add Domain
- Agregar `regalaunacancion.ai`
- Resend te dará registros DNS (TXT y CNAME) — agregarlos en GoDaddy
- Esperar verificación (5-30 min)
- Una vez verificado, los emails saldrán desde `contacto@regalaunacancion.ai`

---

## 📁 ESTRUCTURA DEL PROYECTO

```
regalaunacancion/
├── api/                          ← Backend (Vercel Serverless)
│   ├── lyrics.js                 (Genera letra con Anthropic)
│   ├── suno-generate.js          (Inicia generación de audio)
│   ├── suno-status.js            (Verifica progreso del audio)
│   ├── paypal-create-order.js    (Crea orden PayPal)
│   ├── paypal-capture-order.js   (Captura pago + emails)
│   ├── paypal-webhook.js         (Webhook PayPal)
│   ├── notify.js                 (Emails al cliente)
│   └── download.js               (Descarga MP3)
├── src/
│   ├── main.jsx                  (Entry point)
│   ├── App.jsx                   (Orquestador del flujo)
│   ├── index.css                 (Sistema de diseño)
│   ├── components/
│   │   ├── Landing.jsx           (Hero principal)
│   │   ├── Chat.jsx              (Bot del compositor)
│   │   ├── GeneroPicker.jsx      (Elegir género — NUEVO)
│   │   ├── Estudio.jsx           (Ver letra + autorizar)
│   │   ├── EmailGate.jsx         (Popup de email)
│   │   ├── Generating.jsx        (Loading con cronómetro)
│   │   ├── Preview.jsx           (Demos + paquetes + PayPal)
│   │   └── Success.jsx           (Pantalla post-pago)
│   └── lib/
│       ├── content-filter.js     (Filtro contenido prohibido)
│       ├── generos.js            (5 géneros con prompts)
│       └── loading-phrases.js    (Frases del loading)
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
└── .env.example
```

---

## 🎵 FLUJO DEL USUARIO

```
1. Landing → "CREAR MI CANCIÓN"
2. Chat (2 preguntas):
   - Cuéntanos la historia
   - Nombre y detalles
3. ⭐ NUEVO: Elige género (Rock/Balada/Bachata/Mariachi/Corrido Pop)
4. Generando letra (15 seg)
5. Estudio: ver letra → "AUTORIZAR Y GENERAR DEMOS"
6. Popup de email (obligatorio)
7. Generando audio (3 min) — con cronómetro + mensaje de email
8. Preview con 2 audios + selector de paquete ($249 / $349)
9. Pago PayPal
10. Success con descarga MP3 + upsell de video/karaoke por WhatsApp
```

---

## 🎨 DISEÑO

**Paleta de colores:**
- Fondo: `#0F0B1F` (azul medianoche)
- Card: `#1A1530` (morado oscuro)
- Acento principal: `#B794F6` (lavanda)
- Acento secundario: `#EC4899` (magenta)
- Gradiente: Lavanda → Magenta

**Fuente:** Playfair Display (serif) para títulos, system-ui para body.

---

## 💰 PRECIOS

- **Básico (1 versión):** $249 MXN
- **Doble (2 versiones):** $349 MXN

Procesador: PayPal (acepta tarjeta Visa/Master/AMEX sin necesidad de cuenta PayPal).

---

## 📞 CONTACTO

- **WhatsApp:** +52 618 294 7048
- **Email:** contacto@regalaunacancion.ai
- **Notificaciones ventas:** felipe.orona@gmail.com

---

## 🔧 COMANDOS ÚTILES

```bash
# Desarrollo local
npm run dev

# Build de producción
npm run build

# Desplegar a Vercel
vercel --prod

# Desplegar forzando rebuild
vercel --prod --force

# Ver logs en tiempo real
vercel logs --follow
```

---

## ⚠️ NOTAS IMPORTANTES

1. **`VITE_PAYPAL_CLIENT_ID` NO debe ser Sensitive** — debe estar marcada como Safe en Vercel, sino PayPal no carga en el frontend.

2. **Después de cualquier cambio en variables**, hacer `vercel --prod --force` para recompilar.

3. **Si Apiframe se queda sin créditos**, recargar en https://apiframe.pro (≥ $30 USD recomendado).

4. **Para verificar el dominio en Resend**, los DNS deben propagarse antes de que los emails funcionen desde `contacto@regalaunacancion.ai`. Mientras tanto, usar `onboarding@resend.dev` como FROM_EMAIL temporal.

---

Hecho con 💜 por Sapiens Inteligencia Creativa
