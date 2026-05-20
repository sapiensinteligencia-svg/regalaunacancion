import { useState, useEffect, useRef } from "react";
import { detectarContenidoProhibido } from "../lib/content-filter.js";

const FLUJO = [
  {
    id: "historia",
    msg: "Cuéntame para quién es la canción y qué quieres que diga.\n\nMientras más detalles me compartas, mejor te queda: su nombre, qué tipo de persona es, qué momentos especiales han compartido, qué quieres que sepa al escucharla. Todo suma.",
    field: "historia",
    minChars: 30,
    placeholder: "Escribe aquí tu historia con todos los detalles...",
    inspiraciones: [
      "Es para mi esposa María. Llevamos 10 años juntos y este año celebramos nuestro aniversario. Es la mujer más fuerte que conozco, me dio dos hijos hermosos y siempre me apoya en todo. Quiero que sepa que es el amor de mi vida y que sin ella no sería nada.",
    ]
  },
  {
    id: "extras",
    msg: "Perfecto. Ahora dime el nombre o apodo de quien la dedica (tu nombre o quien hace el regalo), y cualquier detalle adicional (frase especial, recuerdo importante, etc.).",
    field: "extras",
    minChars: 3,
    placeholder: "Ej: De Carlos para María — quiero que mencione el día que nos conocimos en la playa...",
    inspiraciones: [
      "Soy Carlos. Quiero que mencione que la conocí en Cancún, que nuestra canción es 'A Dios le pido' y que somos del DF.",
    ]
  }
];

export default function Chat({ onCompletar, onAtras }) {
  const [paso, setPaso] = useState(0);
  const [mensajes, setMensajes] = useState([]);
  const [escribiendo, setEscribiendo] = useState(false);
  const [textoInput, setTextoInput] = useState("");
  const [datosChat, setDatosChat] = useState({});
  const [bloqueado, setBloqueado] = useState(null);
  const chatRef = useRef(null);

  const pasoActual = FLUJO[paso];

  useEffect(() => {
    setMensajes([]);
    setDatosChat({});
    setPaso(0);
    setEscribiendo(true);
    setTimeout(() => {
      setEscribiendo(false);
      setMensajes([
        { bot: true, texto: "💜 Hola, soy tu compositor personal." },
      ]);
      setTimeout(() => {
        setEscribiendo(true);
        setTimeout(() => {
          setEscribiendo(false);
          setMensajes(prev => [...prev, {
            bot: true,
            texto: "Voy a crear una canción única, hecha solo para esa persona especial. Empecemos."
          }]);
          setTimeout(() => {
            setEscribiendo(true);
            setTimeout(() => {
              setEscribiendo(false);
              setMensajes(prev => [...prev, { bot: true, texto: FLUJO[0].msg }]);
            }, 900);
          }, 400);
        }, 900);
      }, 400);
    }, 700);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [mensajes, escribiendo]);

  const agregarBot = async (texto, delay = 700) => {
    return new Promise(res => {
      setEscribiendo(true);
      setTimeout(() => {
        setEscribiendo(false);
        setMensajes(prev => [...prev, { bot: true, texto }]);
        res();
      }, delay);
    });
  };

  const procesarSiguiente = async (datosNuevos) => {
    const siguiente = paso + 1;

    if (siguiente >= FLUJO.length) {
      await agregarBot("Listo. Ahora elige el género musical... 🎵", 600);
      onCompletar({
        ...datosNuevos,
        protagonista: extraerNombre(datosNuevos.extras),
        dedicador: "",
      });
      return;
    }

    const sig = FLUJO[siguiente];
    await agregarBot(sig.msg, 800);
    setPaso(siguiente);
    setTextoInput("");
  };

  const handleEnviar = async () => {
    const valor = textoInput.trim();
    if (valor.length < pasoActual.minChars) return;

    if (pasoActual.id === "historia") {
      const detectado = detectarContenidoProhibido(valor);
      if (detectado) {
        setBloqueado(detectado);
        return;
      }
    }

    const nuevos = { ...datosChat, [pasoActual.field]: valor };
    setDatosChat(nuevos);
    setMensajes(prev => [...prev, {
      bot: false,
      texto: valor.length > 120 ? valor.substring(0, 120) + "..." : valor
    }]);
    await procesarSiguiente(nuevos);
  };

  if (bloqueado) {
    return (
      <div className="screen flex items-center justify-center" style={{
        background: "var(--bg)", padding: 20,
      }}>
        <div className="card-gold" style={{ maxWidth: 420, textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>🚫</div>
          <h3 className="font-serif" style={{
            fontSize: "1.3rem", color: "var(--cream)", marginBottom: 12,
          }}>Esa temática no la podemos hacer</h3>
          <p style={{ color: "var(--muted-l)", marginBottom: 20, lineHeight: 1.6 }}>
            {bloqueado.sugerencia}
          </p>
          <button className="btn btn-gold btn-full" onClick={() => setBloqueado(null)}>
            ENTENDIDO, VOY A REESCRIBIR
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen" style={{
      background: "var(--bg)", display: "flex",
      flexDirection: "column", height: "100vh",
    }}>
      {/* Header */}
      <div style={{
        background: "var(--bg-card)",
        borderBottom: "1px solid var(--border)",
        padding: "14px 18px",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 42, height: 42, borderRadius: "50%",
          background: "var(--gradient-main)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.2rem",
        }}>💜</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: "var(--cream)", fontSize: ".95rem" }}>Tu Compositor</div>
          <div style={{ fontSize: ".72rem", color: "var(--accent)", display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent)", display: "inline-block" }} />
            En línea
          </div>
        </div>
        <button onClick={onAtras} style={{
          background: "none", border: "none", color: "var(--muted)",
          fontSize: "1.4rem", cursor: "pointer",
        }}>✕</button>
      </div>

      {/* Mensajes */}
      <div ref={chatRef} style={{
        flex: 1, overflowY: "auto", padding: "20px 16px 200px",
        display: "flex", flexDirection: "column", gap: 12,
      }}>
        {mensajes.map((m, i) => (
          <div key={i}>
            <div style={{
              display: "flex", justifyContent: m.bot ? "flex-start" : "flex-end",
            }}>
              <div style={{
                maxWidth: "82%", padding: "12px 16px",
                fontSize: ".93rem", lineHeight: 1.5, borderRadius: 16,
                whiteSpace: "pre-wrap",
                ...(m.bot ? {
                  background: "var(--bg-card)", color: "var(--cream)",
                  borderBottomLeftRadius: 4, border: "1px solid var(--border-l)",
                } : {
                  background: "var(--gradient-main)",
                  color: "white", borderBottomRightRadius: 4, fontWeight: 500,
                }),
              }}>{m.texto}</div>
            </div>
          </div>
        ))}

        {escribiendo && (
          <div style={{ display: "flex", justifyContent: "flex-start" }}>
            <div style={{
              background: "var(--bg-card)", border: "1px solid var(--border-l)",
              padding: "14px 18px", borderRadius: 16, borderBottomLeftRadius: 4,
              display: "flex", gap: 4,
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: "50%", background: "var(--accent)",
                  animation: `blink 1.2s infinite ${i * 0.2}s`,
                }} />
              ))}
              <style>{`@keyframes blink {0%,80%,100%{opacity:.3}40%{opacity:1}}`}</style>
            </div>
          </div>
        )}
      </div>

      {/* Footer Input */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0,
        background: "var(--bg-card)", borderTop: "1px solid var(--border)",
        padding: "14px 16px 24px",
      }}>
        {!escribiendo && pasoActual && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{
                fontSize: ".66rem", letterSpacing: ".15em",
                color: "var(--muted)", textTransform: "uppercase",
              }}>
                {pasoActual.id === "historia" ? "PREGUNTA 1 DE 2" : "PREGUNTA 2 DE 2"}
              </div>
              <button onClick={() => setTextoInput(pasoActual.inspiraciones[0])} style={{
                background: "var(--bg-input)", border: "1.5px solid var(--border)",
                borderRadius: 100, padding: "4px 12px", fontSize: ".72rem",
                color: "var(--accent)", cursor: "pointer",
              }}>✨ Ver ejemplo</button>
            </div>

            <div style={{
              background: "var(--border)", borderRadius: 100, height: 3,
              overflow: "hidden", marginBottom: 10,
            }}>
              <div style={{
                height: "100%", background: "var(--gradient-main)", borderRadius: 100,
                transition: "width .3s",
                width: `${Math.min(100, (textoInput.length / (pasoActual.minChars * 2)) * 100)}%`,
              }} />
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <textarea
                className="input"
                rows={pasoActual.id === "historia" ? 4 : 3}
                placeholder={pasoActual.placeholder}
                value={textoInput}
                onChange={e => setTextoInput(e.target.value)}
                style={{ borderRadius: 18, minHeight: pasoActual.id === "historia" ? 100 : 70 }}
                autoFocus
              />
              <button
                onClick={handleEnviar}
                disabled={textoInput.trim().length < pasoActual.minChars}
                style={{
                  width: 46, height: 46, borderRadius: "50%",
                  background: textoInput.trim().length >= pasoActual.minChars
                    ? "var(--gradient-main)"
                    : "var(--border)",
                  border: "none", color: "white", fontSize: "1.1rem",
                  cursor: textoInput.trim().length >= pasoActual.minChars ? "pointer" : "not-allowed",
                  flexShrink: 0,
                }}
              >➤</button>
            </div>

            <div style={{
              fontSize: ".7rem", color: "var(--muted)",
              marginTop: 6, textAlign: "right",
            }}>
              {textoInput.length} caracteres {textoInput.trim().length < pasoActual.minChars && `(mínimo ${pasoActual.minChars})`}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function extraerNombre(extras) {
  if (!extras) return "El Protagonista";
  const limpio = extras.split(/[,\.\-—–:;\n]/)[0].trim();
  return limpio.length > 50 ? limpio.substring(0, 50) : limpio || "El Protagonista";
}
