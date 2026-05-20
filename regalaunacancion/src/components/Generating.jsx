import { useState, useEffect } from "react";
import { FRASES_LETRA, FRASES_AUDIO } from "../lib/loading-phrases.js";

export default function Generating({ pasoActual = "letra", email = "", generoLabel = "" }) {
  const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0);
  const [fraseIdx, setFraseIdx] = useState(0);

  const esAudio = pasoActual === "audio" || pasoActual === "demos";
  const frases = esAudio ? FRASES_AUDIO : FRASES_LETRA;
  const tiempoEstimadoSeg = esAudio ? 180 : 15;

  useEffect(() => {
    setTiempoTranscurrido(0);
    const interval = setInterval(() => {
      setTiempoTranscurrido(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [pasoActual]);

  useEffect(() => {
    setFraseIdx(0);
    const interval = setInterval(() => {
      setFraseIdx(idx => (idx + 1) % frases.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [pasoActual, frases.length]);

  const formatTiempo = (seg) => {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const segRestantes = Math.max(0, tiempoEstimadoSeg - tiempoTranscurrido);
  const porcentajeAvance = Math.min(100, (tiempoTranscurrido / tiempoEstimadoSeg) * 100);

  return (
    <div className="screen flex items-center justify-center" style={{
      background: "var(--bg)",
      minHeight: "100vh",
      padding: 20,
    }}>
      <div style={{
        maxWidth: 500,
        width: "100%",
        textAlign: "center",
      }}>
        {/* Vinilo girando */}
        <div style={{
          position: "relative",
          width: 220,
          height: 220,
          margin: "0 auto 30px",
        }}>
          <div style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: "var(--gradient-main)",
            opacity: 0.18,
            filter: "blur(40px)",
          }} />
          <div style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background: "radial-gradient(circle, #1A1530 30%, #0F0B1F 70%)",
            border: "3px solid var(--accent)",
            boxShadow: "0 0 40px rgba(183, 148, 246, 0.4)",
            animation: "girar 4s linear infinite",
          }}>
            {[0.85, 0.7, 0.55, 0.4].map((scale, i) => (
              <div key={i} style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "1px solid rgba(183, 148, 246, 0.18)",
                transform: `scale(${scale})`,
              }} />
            ))}
            <div style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: 60,
              height: 60,
              borderRadius: "50%",
              background: "var(--gradient-main)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
            }}>💜</div>
          </div>
          <style>{`@keyframes girar { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
        </div>

        {/* Cronómetro */}
        <div style={{
          fontSize: ".82rem",
          color: "var(--accent)",
          letterSpacing: ".2em",
          marginBottom: 8,
          fontFamily: "monospace",
          fontWeight: 600,
        }}>
          ⏱ {formatTiempo(tiempoTranscurrido)}
          {esAudio && segRestantes > 0 && (
            <span style={{ color: "var(--muted-l)", marginLeft: 12 }}>
              · Faltan ~{formatTiempo(segRestantes)}
            </span>
          )}
        </div>

        {/* Título */}
        <h1 className="font-serif" style={{
          fontSize: "1.8rem",
          color: "var(--cream)",
          marginBottom: 16,
          lineHeight: 1.2,
        }}>
          {esAudio ? "Componiendo tu canción" : "Escribiendo la letra"}
        </h1>

        {generoLabel && esAudio && (
          <div style={{
            color: "var(--accent)",
            fontSize: ".88rem",
            marginBottom: 16,
            fontWeight: 600,
          }}>{generoLabel}</div>
        )}

        {/* Barra de progreso */}
        <div style={{
          background: "var(--bg-card)",
          borderRadius: 100,
          height: 6,
          overflow: "hidden",
          marginBottom: 20,
          maxWidth: 380,
          marginLeft: "auto",
          marginRight: "auto",
        }}>
          <div style={{
            height: "100%",
            background: "var(--gradient-main)",
            borderRadius: 100,
            width: `${porcentajeAvance}%`,
            transition: "width 1s linear",
          }} />
        </div>

        {/* Frase rotando */}
        <div style={{
          background: "var(--bg-card)",
          borderRadius: 14,
          padding: "16px 20px",
          marginBottom: 20,
          border: "1px solid var(--border-l)",
          minHeight: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          <div style={{
            color: "var(--cream)",
            fontStyle: "italic",
            fontSize: ".95rem",
            lineHeight: 1.5,
          }}>
            💎 {frases[fraseIdx]}
          </div>
        </div>

        {/* Mensaje email (solo en audio) */}
        {esAudio && email && (
          <div style={{
            background: "var(--gradient-soft)",
            border: "1px solid var(--border-l)",
            borderRadius: 14,
            padding: 16,
            marginBottom: 20,
            fontSize: ".88rem",
            lineHeight: 1.5,
            color: "var(--cream)",
          }}>
            📧 Te avisaremos a <strong style={{ color: "var(--accent-l)" }}>{email}</strong> en cuanto tu canción esté lista.
            <div style={{
              fontSize: ".78rem",
              color: "var(--muted-l)",
              marginTop: 6,
            }}>
              Puedes cerrar esta página y volver con el enlace del correo. O quédate aquí y verás los demos en cuanto estén.
            </div>
          </div>
        )}

        {/* Pasos */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 8,
          marginTop: 24,
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: pasoActual === "letra" ? 1 : 0.5,
          }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: pasoActual === "letra" ? "var(--accent)" : "var(--bg-card)",
              border: `2px solid ${pasoActual === "letra" ? "var(--accent)" : "var(--border)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: ".9rem",
              color: pasoActual === "letra" ? "white" : "var(--muted)",
              fontWeight: 700,
            }}>
              {pasoActual !== "letra" ? "✓" : "1"}
            </div>
            <div style={{
              fontSize: ".7rem",
              color: "var(--muted-l)",
              marginTop: 4,
            }}>Letra</div>
          </div>

          <div style={{
            width: 30,
            height: 2,
            background: pasoActual !== "letra" ? "var(--accent)" : "var(--border)",
          }} />

          <div style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            opacity: esAudio ? 1 : 0.5,
          }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: esAudio ? "var(--accent)" : "var(--bg-card)",
              border: `2px solid ${esAudio ? "var(--accent)" : "var(--border)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: ".9rem",
              color: esAudio ? "white" : "var(--muted)",
              fontWeight: 700,
            }}>2</div>
            <div style={{
              fontSize: ".7rem",
              color: "var(--muted-l)",
              marginTop: 4,
            }}>Audio</div>
          </div>
        </div>
      </div>
    </div>
  );
}
