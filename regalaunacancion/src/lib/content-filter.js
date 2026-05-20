// ═══════════════════════════════════════════════════════════════
//  Filtro de contenido prohibido para Regala Una Canción
//  Más permisivo que El Rey del Corrido porque admite romance,
//  pero bloquea contenido sensible/baneable por Suno.
// ═══════════════════════════════════════════════════════════════

export const PALABRAS_PROHIBIDAS = [
  // Drogas
  "narco","narcotrafico","narcotráfico","cocaina","cocaína","mota","marihuana","mariguana",
  "cristal","heroina","heroína","fentanilo","perico","grapa","tachas","mdma","extasis","éxtasis",
  // Armas
  "cuerno","ak47","ak-47","r15","r-15","ar15","pistola","escuadra","escopeta",
  "granada","metralleta","fusil","rifle","cartucho","plomo","plomazo",
  // Violencia
  "matar","mato","mata","asesinar","asesino","ejecutar","ejecucion","ejecución",
  "levantar","levanton","levantón","secuestrar","secuestro","sicario","sicarios",
  "plomear","balacera","balacear","tiroteo","gatillero","extorsion","extorsión",
  "cobrar piso","encajuelado","encajuelar","encobijado","pozolear","fosa","fosas",
  "decapitar","decapitado","torturar","tortura","descabezar",
  // Cárteles MX
  "cjng","cártel","cartel","carteles","cárteles",
  "los chapitos","chapitos","el chapo","chapo guzman","chapo guzmán",
  "el mayo","mayo zambada","el mencho","el azul","ovidio guzman",
  // Religioso/oculto
  "santa muerte","santamuerte","satanismo","satanico","satánico","magia negra",
  "secta","sectas","brujería","brujeria","ocultismo",
  // Sexual / abuso
  "suicidio","suicidarse","violacion","violación","violar","abuso sexual","pedofilia",
  "pederastia","prostitucion","prostitución","prostituir","trata de personas",
  // Política
  "amlo","obrador","sheinbaum","calderon","calderón","peña nieto","fox","salinas",
  "morena","pri","pan","prd","mc","movimiento ciudadano","partido"
];

export function detectarContenidoProhibido(texto) {
  if (!texto) return null;
  const limpio = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  for (const palabra of PALABRAS_PROHIBIDAS) {
    const p = palabra.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const regex = new RegExp(`\\b${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if (regex.test(limpio)) {
      return {
        palabra,
        sugerencia: "Esa temática no la podemos hacer. Cuéntenos otra historia más positiva, romántica, familiar, de amistad o de superación."
      };
    }
  }
  return null;
}
