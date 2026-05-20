import { useState } from "react";
import { GENEROS_LIST } from "../lib/generos.js";

export default function GeneroPicker({ onSeleccionar, onAtras }) {
  const [seleccionado, setSeleccionado] = useState(null);

  const handleContinuar = () => {
    if (!seleccionado) return;
    onSeleccionar(seleccionado);
  };

  return (
    <div className="screen" style={{
      background: "var(--bg)",
      minHeight: "100vh",
      padding: "30px 16px 50px",
    }}>
      <div style={{ maxWidth: 560, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: "2.8rem", marginBottom: 8 }}>🎵</div>
          <div style={{
            fontSize: ".72rem",
            letterSpacing: ".25em",
            color: "var(--accent)",
            textTransform: "uppercase",
            marginBottom: 8,
            fontWeight: 600,
          }}>PASO 2 DE 4 · ELIGE EL GÉNERO</div>
          <h1 className="font-serif" style={{
            fontSize: "1.8rem",
            color: "var(--cream)",
            lineHeight: 1.2,
            margin: 0,
          }}>¿Cómo quieres que suene?</h1>
          <p style={{
            color: "var(--muted-l)",
            marginTop: 10,
            fontSize: ".95rem",
            lineHeight: 1.5,
          }}>Elige el estilo musical que más le guste a la persona a quien dedicarás la canción.</p>
        </div>

        {/* Grid de géneros */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(155px, 1fr))",
          gap: 12,
          marginBottom: 24,
        }}>
          {GENEROS_LIST.map(g => {
            const isSelected = seleccionado?.id === g.id;
            return (
              <button
                key={g.id}
                onClick={() => setSeleccionado(g)}
                style={{
                  background: isSelected ? "var(--gradient-soft)" : "var(--bg-card)",
                  border: isSelected
                    ? `2px solid var(--accent)`
                    : "1px solid var(--border)",
                  borderRadius: 16,
                  padding: "18px 14px",
                  cursor: "pointer",
                  transition: "all .2s",
                  textAlign: "center",
                  position: "relative",
                  transform: isSelected ? "scale(1.02)" : "scale(1)",
                  boxShadow: isSelected
                    ? "0 8px 24px rgba(183, 148, 246, 0.25)"
                    : "none",
                }}
              >
                {isSelected && (
                  <div style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    width: 22,
                    height: 22,
                    background: "var(--gradient-main)",
                    color: "white",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: ".82rem",
                    fontWeight: 700,
                  }}>✓</div>
                )}
                <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>{g.emoji}</div>
                <div style={{
                  fontWeight: 700,
                  color: "var(--cream)",
                  fontSize: "1rem",
                  marginBottom: 4,
                }}>{g.label}</div>
                <div style={{
                  fontSize: ".75rem",
                  color: "var(--muted-l)",
                  lineHeight: 1.4,
                }}>{g.descripcion}</div>
              </button>
            );
          })}
        </div>

        {/* Botón continuar */}
        <button
          onClick={handleContinuar}
          disabled={!seleccionado}
          className="btn btn-gold btn-full"
          style={{
            fontSize: "1rem",
            padding: "18px 20px",
            marginBottom: 10,
            opacity: !seleccionado ? 0.4 : 1,
          }}
        >
          {seleccionado
            ? `${seleccionado.emoji} CREAR CANCIÓN EN ${seleccionado.label.toUpperCase()} →`
            : "ELIGE UN GÉNERO PARA CONTINUAR"}
        </button>

        <button
          onClick={onAtras}
          style={{
            width: "100%",
            padding: 12,
            background: "transparent",
            border: "1px solid var(--border-l)",
            color: "var(--muted-l)",
            borderRadius: 100,
            cursor: "pointer",
            fontSize: ".88rem",
          }}
        >← Cambiar la historia</button>

        <div style={{
          textAlign: "center",
          fontSize: ".78rem",
          color: "var(--muted)",
          marginTop: 16,
          lineHeight: 1.5,
        }}>
          💡 Tip: Si no estás seguro, la <strong style={{ color: "var(--accent-l)" }}>balada romántica</strong> es la más popular para dedicar.
        </div>
      </div>
    </div>
  );
}
