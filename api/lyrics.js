// ═══════════════════════════════════════════════════════════════
//  /api/lyrics — Genera letra de canción personalizada
//  Soporta 5 géneros: rock, balada, bachata, mariachi, corrido pop
// ═══════════════════════════════════════════════════════════════

const PALABRAS_PROHIBIDAS = [
  "narco","narcotrafico","narcotráfico","cocaina","cocaína","mota","marihuana","mariguana",
  "cristal","heroina","heroína","fentanilo","perico","grapa","tachas","mdma","extasis","éxtasis",
  "cuerno","ak47","ak-47","r15","r-15","ar15","pistola","escuadra","escopeta",
  "granada","metralleta","fusil","rifle","cartucho","plomo","plomazo",
  "matar","mato","mata","asesinar","asesino","ejecutar","ejecucion","ejecución",
  "levantar","levanton","levantón","secuestrar","secuestro","sicario","sicarios",
  "plomear","balacera","balacear","tiroteo","gatillero","extorsion","extorsión",
  "cobrar piso","encajuelado","encajuelar","encobijado","pozolear","fosa","fosas",
  "decapitar","decapitado","torturar","tortura","descabezar",
  "cjng","cártel","cartel","carteles","cárteles",
  "los chapitos","chapitos","el chapo","chapo guzman","chapo guzmán",
  "santa muerte","santamuerte","satanismo","satanico","satánico","magia negra",
  "secta","sectas","brujería","brujeria","ocultismo",
  "suicidio","suicidarse","violacion","violación","violar","abuso sexual","pedofilia",
  "pederastia","prostitucion","prostitución","prostituir","trata de personas",
  "amlo","obrador","sheinbaum","calderon","calderón","peña nieto",
  "morena","pri","pan","prd","mc","movimiento ciudadano","partido"
];

const INSTRUCCIONES_GENERO = {
  rock: "Una canción de rock en español, con energía emotiva e intensa.",
  balada: "Una balada romántica en español, suave, emotiva, con metáforas hermosas.",
  bachata: "Una bachata romántica en español, con ritmo tropical y letra que mezcle amor y sentimiento.",
  mariachi: "Una ranchera mariachi tradicional en español, con orgullo mexicano y sentimiento profundo.",
  corridopop: "Un corrido pop estilo Christian Nodal en español, moderno pero con sentimiento tradicional.",
};

function detectarProhibido(texto) {
  if (!texto) return null;
  const limpio = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const palabra of PALABRAS_PROHIBIDAS) {
    const p = palabra.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const regex = new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (regex.test(limpio)) return palabra;
  }
  return null;
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "ANTHROPIC_API_KEY no configurada" });

  try {
    const { historia, extras, genero, generoLabel } = req.body;

    if (!historia || historia.length < 20) {
      return res.status(400).json({ error: "La historia es muy corta. Necesitamos más detalles." });
    }

    const textoCompleto = `${historia} ${extras || ""}`;
    const prohibido = detectarProhibido(textoCompleto);
    if (prohibido) {
      return res.status(400).json({
        error: "contenido_prohibido",
        palabra: prohibido,
        mensaje: "No podemos crear canciones con ese tema. Cuéntenos otra historia más positiva o romántica."
      });
    }

    const instruccionGenero = INSTRUCCIONES_GENERO[genero] || INSTRUCCIONES_GENERO.balada;

    // ═══════════════════════════════════════════════════════════════
    //  PROMPT — Adaptado a múltiples géneros
    // ═══════════════════════════════════════════════════════════════
    const userPrompt = `Genera una letra para una canción personalizada de género ${generoLabel || "Balada"}, con una duración aproximada de 3 minutos y medio. ${instruccionGenero}

ESTRUCTURA OBLIGATORIA:
- Verso 1 (4 renglones)
- Coro (4 renglones)
- Verso 2 (4 renglones)
- Puente (4 renglones)
- Verso 3 (4 renglones)
- Coro final (4 renglones)

REGLAS:
- Letra bien estructurada con rima ABAB o ABCB y coherencia.
- Temas POSITIVOS: amor, amistad, familia, esfuerzo, superación, dedicatorias, recuerdos, tradiciones.
- EVITA completamente: narcotráfico, drogas, violencia, apodos alusivos a narcotraficantes, lenguaje vulgar, sexualidad explícita, satanismo, santa muerte, magia negra, sectas, secuestros, prostitución, política, políticos o partidos políticos.
- Lo que NO sea párrafo o título debe estar entre corchetes (ej: [Verso 1], [Coro]).

INFORMACIÓN DEL CLIENTE:

HISTORIA / DEDICATORIA:
${historia}

NOMBRE / DETALLES ADICIONALES:
${extras || "Use el nombre que aparece en la historia"}

GÉNERO: ${generoLabel || "Balada Romántica"}

FORMATO DE SALIDA OBLIGATORIO — Responde EXACTAMENTE así:

TITULO: [Nombre creativo y emotivo de la canción, sin corchetes]

[Verso 1]
(4 renglones presentando a quien va dedicada o el sentimiento principal)

[Coro]
(4 renglones pegajosos, emotivos, fáciles de cantar)

[Verso 2]
(4 renglones desarrollando la historia/emoción)

[Puente]
(4 renglones de transición emotiva)

[Verso 3]
(4 renglones de cierre con la emoción más fuerte)

[Coro final]
(repite el coro)

REGLAS CRÍTICAS:
- Empieza directamente con "TITULO: " seguido del título.
- NO uses corchetes ALREDEDOR del título. Solo en las etiquetas como [Verso 1].
- NO hagas preguntas. NO pidas más información. NO agregues explicaciones.
- Si falta algún detalle, invéntalo de manera coherente y romántica.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1500,
        messages: [{ role: "user", content: userPrompt }]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      console.error("Anthropic error:", data);
      return res.status(response.status).json({
        error: "Error generando letra",
        detalle: data.error?.message || JSON.stringify(data)
      });
    }

    const texto = data.content?.map(b => b.text || "").join("") || "";

    const prohibidoEnSalida = detectarProhibido(texto);
    if (prohibidoEnSalida) {
      return res.status(400).json({
        error: "contenido_prohibido",
        mensaje: "La canción generada contiene contenido no permitido. Intente con otra historia."
      });
    }

    // Detectar si Claude devolvió preguntas en vez de letra
    if (texto.includes("¿") && !texto.match(/\[(Verso|Coro|Puente)/i)) {
      return res.status(500).json({
        error: "respuesta_invalida",
        mensaje: "El sistema no pudo generar la letra. Intente con más detalles."
      });
    }

    // Extracción mejorada del título
    let titulo = "Tu Canción";
    let letra = texto.trim();

    const lineas = texto.split("\n");
    let lineaIndexTitulo = -1;

    for (let i = 0; i < lineas.length; i++) {
      const linea = lineas[i].trim();
      const match = linea.match(/^(?:T[ÍI]TULO|TITULO):\s*[""']?(.+?)[""']?\s*$/i);
      if (match) {
        titulo = match[1].trim()
          .replace(/^["""'\[]+/, "")
          .replace(/["""'\]]+$/, "");
        lineaIndexTitulo = i;
        break;
      }
    }

    if (lineaIndexTitulo >= 0) {
      letra = lineas.slice(lineaIndexTitulo + 1).join("\n").trim();
    } else {
      for (const linea of lineas.slice(0, 5)) {
        const trimmed = linea.trim();
        if (trimmed && !trimmed.startsWith("[") && !trimmed.startsWith("(")) {
          if (trimmed.length > 0 && trimmed.length < 80) {
            titulo = trimmed.replace(/^["""']+/, "").replace(/["""']+$/, "");
            break;
          }
        }
      }
    }

    titulo = titulo.replace(/^[\[\("'"""]+/, "").replace(/[\]\)"'"""]+$/, "").trim();
    if (!titulo || titulo.length > 100) titulo = "Tu Canción";

    console.log("🎵 Letra generada:", titulo, "género:", genero);

    return res.status(200).json({ titulo, letra });
  } catch (err) {
    console.error("Error en /api/lyrics:", err);
    return res.status(500).json({ error: err.message });
  }
}
