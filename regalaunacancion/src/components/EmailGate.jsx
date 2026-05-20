import { useState } from "react";

export default function EmailGate({ onContinuar, onAtras, titulo }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const validarEmail = (e) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!validarEmail(email)) {
      setError("Por favor ingresa un email válido");
      return;
    }
    setError("");
    setEnviando(true);
    onContinuar({ email });
  };

  return (
    <div className="screen flex items-center justify-center" style={{
      background: "var(--bg)",
      minHeight: "100vh",
      padding: 20,
    }}>
      <div className="card-gold" style={{
        maxWidth: 460,
        width: "100%",
        position: "relative",
      }}>
        {/* Cerrar */}
        <button
          onClick={onAtras}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            background: "none",
            border: "none",
            color: "var(--muted)",
            fontSize: "1.4rem",
            cursor: "pointer",
            padding: 4,
          }}
          aria-label="Cerrar"
        >✕</button>

        {/* Icono */}
        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div style={{ fontSize: "2.8rem" }}>📧</div>
        </div>

        {/* Headline */}
        <h2 className="font-serif" style={{
          textAlign: "center",
          fontSize: "1.5rem",
          color: "var(--cream)",
          marginBottom: 8,
          lineHeight: 1.2,
        }}>
          ¿A dónde te avisamos?
        </h2>

        <p style={{
          textAlign: "center",
          color: "var(--muted-l)",
          fontSize: ".95rem",
          marginBottom: 20,
          lineHeight: 1.5,
        }}>
          Indica tu correo. Te enviaremos tu canción <strong style={{ color: "var(--accent-l)" }}>"{titulo || 'Tu Canción'}"</strong> cuando esté lista (≈ 3 minutos).
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 14 }}>
            <input
              type="email"
              className="input"
              placeholder="tu@email.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoFocus
              disabled={enviando}
              style={{
                fontSize: "1rem",
                padding: "14px 16px",
              }}
            />
            {error && (
              <div style={{
                color: "#ff6b6b",
                fontSize: ".82rem",
                marginTop: 8,
                paddingLeft: 4,
              }}>⚠️ {error}</div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-gold btn-full"
            disabled={enviando || !email}
            style={{
              fontSize: "1rem",
              padding: "16px 20px",
              opacity: (!email || enviando) ? 0.5 : 1,
            }}
          >
            {enviando ? "ENVIANDO..." : "🎵 GENERAR MIS DEMOS →"}
          </button>
        </form>

        <div style={{
          textAlign: "center",
          marginTop: 14,
          fontSize: ".75rem",
          color: "var(--muted)",
          letterSpacing: ".1em",
        }}>
          🔒 SIN SPAM · SIN COMPROMISO · PRIMERO ESCUCHA, LUEGO DECIDE
        </div>
      </div>
    </div>
  );
}
