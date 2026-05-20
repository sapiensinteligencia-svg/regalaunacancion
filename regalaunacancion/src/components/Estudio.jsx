import { useState } from "react";

export default function Estudio({ titulo, letra, generoLabel, onAutorizar, onCancelar }) {
  const [autorizando, setAutorizando] = useState(false);

  const handleAutorizar = () => {
    setAutorizando(true);
    onAutorizar();
  };

  return (
    <div className="screen" style={{
      background: "var(--bg)",
      minHeight: "100vh",
      padding: "30px 16px 50px",
    }}>
      <div style={{ maxWidth: 580, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 8 }}>📝</div>
          <div style={{
            fontSize: ".72rem",
            letterSpacing: ".25em",
            color: "var(--accent)",
            textTransform: "uppercase",
            marginBottom: 8,
            fontWeight: 600,
          }}>ESTA ES LA LETRA · {generoLabel || ""}</div>
          <h1 className="font-serif" style={{
            fontSize: "1.7rem",
            color: "var(--cream)",
            lineHeight: 1.2,
            margin: 0,
          }}>"{titulo}"</h1>
        </div>

        {/* Letra */}
        <div className="card-gold" style={{
          marginBottom: 20,
          padding: "24px 20px",
        }}>
          <pre style={{
            whiteSpace: "pre-wrap",
            fontFamily: "inherit",
            color: "var(--cream)",
            fontSize: ".95rem",
            lineHeight: 1.7,
            margin: 0,
          }}>{letra}</pre>
        </div>

        {/* Aviso importante */}
        <div style={{
          background: "var(--gradient-soft)",
          border: "1px solid var(--border-l)",
          borderRadius: 12,
          padding: 14,
          marginBottom: 20,
          textAlign: "center",
        }}>
          <div style={{
            fontSize: ".88rem",
            color: "var(--cream)",
            lineHeight: 1.5,
          }}>
            ⚠️ <strong style={{ color: "var(--accent-l)" }}>Una vez autorizada, no hay correcciones</strong> en los demos.
          </div>
          <div style={{
            fontSize: ".82rem",
            color: "var(--muted-l)",
            marginTop: 4,
          }}>Léela bien antes de continuar.</div>
        </div>

        {/* Botones */}
        <button
          onClick={handleAutorizar}
          disabled={autorizando}
          className="btn btn-gold btn-full"
          style={{
            fontSize: "1rem",
            padding: "18px 20px",
            marginBottom: 10,
          }}
        >
          {autorizando ? "PROCESANDO..." : "✅ AUTORIZO Y GENERAR DEMOS"}
        </button>

        <button
          onClick={onCancelar}
          disabled={autorizando}
          style={{
            width: "100%",
            padding: "14px 20px",
            background: "transparent",
            border: "1px solid var(--border-l)",
            color: "var(--muted-l)",
            borderRadius: 100,
            cursor: autorizando ? "not-allowed" : "pointer",
            fontSize: ".9rem",
            opacity: autorizando ? 0.5 : 1,
          }}
        >
          ← Cambiar mi historia
        </button>

        <div style={{
          textAlign: "center",
          fontSize: ".78rem",
          color: "var(--muted)",
          marginTop: 16,
        }}>
          Demos en 1-3 minutos · 100% gratis · Paga solo si te gusta
        </div>
      </div>
    </div>
  );
}
