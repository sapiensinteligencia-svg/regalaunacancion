// ═══════════════════════════════════════════════════════════════
//  Géneros disponibles en Regala Una Canción
//  Cada uno con su prompt para Suno y configuración visual
// ═══════════════════════════════════════════════════════════════

export const GENEROS = {
  rock: {
    id: "rock",
    label: "Rock",
    emoji: "🎸",
    descripcion: "Energía, fuerza y emoción al máximo",
    sunoStyle: "rock ballad en español, electric guitars, drums, powerful vocals, emotional, latin rock style, mid-tempo",
    promptInstrucciones: "Una canción de rock en español, con energía emotiva. Estructura con verso, coro pegajoso, segundo verso, puente fuerte y coro final. Letra apasionada, intensa. Rima ABAB o ABCB.",
    color: "#EF4444",
  },

  balada: {
    id: "balada",
    label: "Balada Romántica",
    emoji: "💜",
    descripcion: "Para conquistar y declarar amor",
    sunoStyle: "balada romántica latina en español, piano, acoustic guitar, strings, soft vocals, emotional, slow tempo, romantic ballad style",
    promptInstrucciones: "Una balada romántica en español, suave, emotiva. Verso, coro romántico, segundo verso, puente intenso y coro final. Letra dulce, sincera, con metáforas hermosas. Rima ABAB.",
    color: "#EC4899",
  },

  bachata: {
    id: "bachata",
    label: "Bachata",
    emoji: "🌴",
    descripcion: "Romántica, tropical, perfecta para enamorar",
    sunoStyle: "bachata romántica en español, requinto guitar, bongos, güira, smooth vocals, mid-tempo, dominican style, romantic",
    promptInstrucciones: "Una bachata romántica en español, con ritmo tropical. Verso, coro romántico y bailable, segundo verso, puente emotivo y coro final. Letra de amor, sufrimiento dulce o conquista. Rima ABAB.",
    color: "#06B6D4",
  },

  mariachi: {
    id: "mariachi",
    label: "Mariachi",
    emoji: "🎺",
    descripcion: "Tradición mexicana en su máxima expresión",
    sunoStyle: "ranchera mariachi mexicano, trumpets, violins, guitars, vihuela, passionate male vocals, traditional mexican style",
    promptInstrucciones: "Una ranchera mariachi tradicional en español, con orgullo mexicano. Verso, coro emotivo, segundo verso, puente con sentimiento y coro final. Letra sobre amor, tierra, tradición o familia. Rima ABAB.",
    color: "#F59E0B",
  },

  corridopop: {
    id: "corridopop",
    label: "Corrido Pop",
    emoji: "🤠",
    descripcion: "Estilo Christian Nodal, fusión moderna",
    sunoStyle: "corrido pop estilo Christian Nodal, mariachi pop, modern mexican, acoustic guitar, trumpets, emotional vocals, mid-tempo, latin pop",
    promptInstrucciones: "Un corrido pop estilo Christian Nodal o Espinoza Paz en español, moderno pero tradicional. Verso, coro pegajoso, segundo verso, puente y coro final. Letra sobre amor, desamor o superación. Rima ABAB.",
    color: "#A855F7",
  },
};

export const GENEROS_LIST = Object.values(GENEROS);

export function getGenero(id) {
  return GENEROS[id] || GENEROS.balada;
}
