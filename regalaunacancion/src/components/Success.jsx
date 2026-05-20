export default function Success({ titulo, audios = [], plan, email }) {
  const planLabel = plan === "doble" ? "2 versiones" : "1 versión";

  const descargarAudio = (audio, idx) => {
    if (!audio?.url) return;
    const link = document.createElement("a");
    link.href = `/api/download?id=${audio.id}&url=${encodeURIComponent(audio.url)}`;
    link.download = `${titulo}-version-${idx + 1}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const audiosVisibles = plan === "sencillo" ? audios.slice(0, 1) : audios;

  return (
    <div className="screen" style={{
      background: "var(--bg)",
      minHeight: "100vh",
      padding: "30px 16px 50px",
    }}>
      <div style={{ maxWidth: 500, margin: "0 auto" }}>

        {/* Header de éxito */}
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div style={{ fontSize: "4rem", marginBottom: 12 }}>💜</div>
          <div style={{
            fontSize: ".75rem",
            letterSpacing: ".25em",
            color: "#10B981",
            textTransform: "uppercase",
            marginBottom: 10,
            fontWeight: 700,
          }}>✅ PAGO CONFIRMADO</div>
          <h1 className="font-serif" style={{
            fontSize: "2rem",
            color: "var(--cream)",
            lineHeight: 1.1,
            marginBottom: 8,
          }}>¡Tu canción es tuya!</h1>
          <p style={{
            color: "var(--accent-l)",
            fontSize: "1rem",
            fontStyle: "italic",
          }}>"{titulo}"</p>
        </div>

        {/* Descargas */}
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--accent)",
          borderRadius: 16,
          padding: 20,
          marginBottom: 16,
        }}>
          <div style={{
            fontSize: ".75rem",
            letterSpacing: ".15em",
            color: "var(--accent)",
            textTransform: "uppercase",
            marginBottom: 12,
            textAlign: "center",
            fontWeight: 600,
          }}>📥 DESCARGA TUS ARCHIVOS</div>

          {audiosVisibles.map((audio, idx) => (
            <button
              key={idx}
              onClick={() => descargarAudio(audio, idx)}
              className="btn btn-gold btn-full"
              style={{
                marginBottom: 10,
                fontSize: ".95rem",
                padding: "14px 18px",
              }}
            >
              ⬇ Descargar Versión {idx + 1} (MP3)
            </button>
          ))}
        </div>

        {/* Email confirmación */}
        {email && (
          <div style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: 14,
            marginBottom: 16,
            textAlign: "center",
            fontSize: ".88rem",
            color: "var(--cream)",
            lineHeight: 1.5,
          }}>
            📧 También te enviamos copia a:<br/>
            <strong style={{ color: "var(--accent-l)" }}>{email}</strong>
          </div>
        )}

        {/* Upsell */}
        <div className="card-gold" style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: ".72rem",
            letterSpacing: ".15em",
            color: "var(--accent)",
            textAlign: "center",
            marginBottom: 6,
            fontWeight: 600,
          }}>🔥 LLÉVALO AL SIGUIENTE NIVEL</div>
          <h3 className="font-serif" style={{
            textAlign: "center",
            color: "var(--cream)",
            fontSize: "1.15rem",
            marginBottom: 14,
          }}>¿Le agregamos video, karaoke u otra versión?</h3>

          <ul style={{
            listStyle: "none",
            padding: 0,
            marginBottom: 16,
            fontSize: ".88rem",
            color: "var(--cream)",
          }}>
            <li style={{ marginBottom: 6 }}>🎬 <strong>Video personalizado</strong> con sus fotos</li>
            <li style={{ marginBottom: 6 }}>🎤 <strong>Karaoke</strong> con la letra animada</li>
            <li style={{ marginBottom: 6 }}>🎵 <strong>Versión adicional</strong> en otro estilo</li>
          </ul>

          <a
            href="https://wa.me/5216182947048?text=Hola%2C%20quiero%20agregar%20video%2Fkaraoke%20a%20mi%20canci%C3%B3n"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-wa btn-full"
            style={{ fontSize: ".95rem" }}
          >💬 ESCRÍBENOS POR WHATSAPP</a>

          <div style={{
            fontSize: ".75rem",
            color: "var(--muted)",
            textAlign: "center",
            marginTop: 10,
          }}>+52 618 294 7048 · Te respondemos al instante</div>
        </div>

        <div style={{
          textAlign: "center",
          color: "var(--muted-l)",
          fontSize: ".88rem",
          marginTop: 30,
          fontStyle: "italic",
        }}>
          Gracias por confiar en Regala Una Canción 💜
          <div style={{ marginTop: 6, color: "var(--accent-l)" }}>
            Una dedicatoria que jamás olvidará.
          </div>
        </div>
      </div>
    </div>
  );
}
