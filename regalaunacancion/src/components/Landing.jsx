import { useEffect, useState } from "react";

export default function Landing({ onComenzar }) {
  const [genero, setGenero] = useState(0);
  const generos = ["Rock", "Balada", "Bachata", "Mariachi", "Corrido Pop"];

  useEffect(() => {
    const interval = setInterval(() => {
      setGenero(g => (g + 1) % generos.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="screen" style={{ background: "var(--bg)", minHeight: "100vh", paddingBottom: 60 }}>
      {/* Hero Section */}
      <section style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "30px 20px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background gradient orbs */}
        <div style={{
          position: "absolute",
          top: "10%",
          left: "20%",
          width: 300,
          height: 300,
          background: "radial-gradient(circle, rgba(183, 148, 246, 0.15), transparent 70%)",
          borderRadius: "50%",
          filter: "blur(40px)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute",
          bottom: "20%",
          right: "10%",
          width: 280,
          height: 280,
          background: "radial-gradient(circle, rgba(236, 72, 153, 0.15), transparent 70%)",
          borderRadius: "50%",
          filter: "blur(40px)",
          pointerEvents: "none",
        }} />

        {/* Badge superior */}
        <div style={{
          background: "var(--gradient-soft)",
          border: "1px solid var(--border-l)",
          padding: "6px 14px",
          borderRadius: 100,
          fontSize: ".75rem",
          letterSpacing: ".15em",
          color: "var(--accent-l)",
          marginBottom: 20,
          fontWeight: 600,
        }}>
          💜 LA DEDICATORIA MÁS ORIGINAL
        </div>

        {/* Headline principal */}
        <h1 className="font-serif" style={{
          fontSize: "clamp(2.2rem, 7vw, 3.8rem)",
          lineHeight: 1.05,
          marginBottom: 18,
          color: "var(--cream)",
          maxWidth: 700,
        }}>
          Regala una canción que <span style={{
            background: "var(--gradient-main)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>jamás olvidará</span>
        </h1>

        {/* Subhead */}
        <p style={{
          fontSize: "clamp(1rem, 3vw, 1.15rem)",
          color: "var(--muted-l)",
          maxWidth: 540,
          lineHeight: 1.5,
          marginBottom: 12,
        }}>
          Crea una canción única, personalizada, con su historia, en menos de 5 minutos.
        </p>

        {/* Géneros rotando */}
        <div style={{
          fontSize: "1.1rem",
          color: "var(--accent)",
          marginBottom: 30,
          minHeight: 30,
          fontWeight: 600,
        }}>
          🎵 {generos[genero]}
        </div>

        {/* CTA principal */}
        <button
          onClick={onComenzar}
          className="btn btn-gold"
          style={{
            fontSize: "1.05rem",
            padding: "18px 36px",
            marginBottom: 14,
          }}
        >
          🎵 CREAR MI CANCIÓN
        </button>

        <p style={{
          fontSize: ".82rem",
          color: "var(--muted)",
          letterSpacing: ".05em",
        }}>
          Primero escuchas · Después decides
        </p>

        {/* 4 pasos visuales */}
        <div style={{
          marginTop: 50,
          maxWidth: 600,
          width: "100%",
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: 18,
          padding: 22,
        }}>
          <div style={{
            fontSize: ".72rem",
            letterSpacing: ".2em",
            color: "var(--accent)",
            textTransform: "uppercase",
            marginBottom: 16,
            fontWeight: 600,
          }}>4 PASOS · 100% AUTOMÁTICO</div>

          {[
            { n: 1, t: "Cuéntanos tu historia", d: "Para quién es y qué quieres que diga" },
            { n: 2, t: "Elige el género musical", d: "Rock, balada, bachata, mariachi o corrido pop" },
            { n: 3, t: "Autoriza la letra", d: "Te mostramos la letra antes de cantar" },
            { n: 4, t: "Escucha 2 demos gratis", d: "Pagas solo si te encanta. $249-$349 MXN" },
          ].map(paso => (
            <div key={paso.n} style={{
              display: "flex",
              gap: 14,
              padding: "12px 0",
              borderBottom: paso.n < 4 ? "1px solid var(--border)" : "none",
              alignItems: "flex-start",
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "var(--gradient-main)",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: ".88rem",
                fontWeight: 700,
                flexShrink: 0,
              }}>{paso.n}</div>
              <div style={{ textAlign: "left", flex: 1 }}>
                <div style={{
                  fontWeight: 700,
                  color: "var(--cream)",
                  fontSize: ".95rem",
                  marginBottom: 2,
                }}>{paso.t}</div>
                <div style={{
                  fontSize: ".82rem",
                  color: "var(--muted-l)",
                }}>{paso.d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sección perfecto para */}
      <section style={{
        padding: "40px 20px",
        maxWidth: 700,
        margin: "0 auto",
      }}>
        <h2 className="font-serif" style={{
          textAlign: "center",
          fontSize: "1.8rem",
          color: "var(--cream)",
          marginBottom: 28,
        }}>
          Perfecto para regalar a...
        </h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: 14,
        }}>
          {[
            { e: "💑", t: "Tu pareja", d: "Aniversario, cumpleaños, conquista" },
            { e: "👩‍👧‍👦", t: "Mamá", d: "Día de las madres, su cumpleaños" },
            { e: "👨‍👧", t: "Papá", d: "Día del padre, agradecimiento" },
            { e: "👵", t: "Abuelos", d: "Homenaje, tradición familiar" },
            { e: "🎂", t: "Cumpleañero", d: "Una sorpresa única" },
            { e: "💔", t: "Disculparte", d: "Cuando las palabras no bastan" },
            { e: "👰", t: "Bodas", d: "Primer baile, dedicatoria" },
            { e: "🌟", t: "Para ti", d: "Date un regalo único" },
          ].map((item, i) => (
            <div key={i} className="card" style={{
              textAlign: "center",
              padding: 16,
            }}>
              <div style={{ fontSize: "2rem", marginBottom: 6 }}>{item.e}</div>
              <div style={{
                fontWeight: 700,
                color: "var(--cream)",
                fontSize: ".95rem",
                marginBottom: 4,
              }}>{item.t}</div>
              <div style={{
                fontSize: ".76rem",
                color: "var(--muted-l)",
                lineHeight: 1.4,
              }}>{item.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sección precios */}
      <section style={{
        padding: "20px 20px 40px",
        maxWidth: 600,
        margin: "0 auto",
        textAlign: "center",
      }}>
        <h2 className="font-serif" style={{
          fontSize: "1.6rem",
          color: "var(--cream)",
          marginBottom: 8,
        }}>Precios honestos</h2>
        <p style={{
          color: "var(--muted-l)",
          marginBottom: 24,
          fontSize: ".95rem",
        }}>Pagas solo si te encanta. Sin compromiso.</p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
          gap: 14,
        }}>
          <div className="card">
            <div style={{ fontSize: ".75rem", color: "var(--muted)", letterSpacing: ".15em", marginBottom: 6 }}>BÁSICO</div>
            <div className="font-serif" style={{
              fontSize: "2.5rem",
              color: "var(--accent)",
              marginBottom: 4,
            }}>$249</div>
            <div style={{ fontSize: ".75rem", color: "var(--muted-l)", marginBottom: 12 }}>MXN · 1 versión</div>
            <div style={{ fontSize: ".82rem", color: "var(--cream)", lineHeight: 1.6 }}>
              ✓ Una versión completa<br/>
              ✓ Descarga MP3<br/>
              ✓ Sin marca de agua
            </div>
          </div>

          <div className="card-gold" style={{ position: "relative" }}>
            <div style={{
              position: "absolute",
              top: -10,
              right: 14,
              background: "var(--gradient-main)",
              color: "white",
              fontSize: ".68rem",
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: 100,
              letterSpacing: ".1em",
            }}>RECOMENDADO</div>
            <div style={{ fontSize: ".75rem", color: "var(--accent)", letterSpacing: ".15em", marginBottom: 6 }}>DOBLE</div>
            <div className="font-serif" style={{
              fontSize: "2.5rem",
              background: "var(--gradient-main)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: 4,
            }}>$349</div>
            <div style={{ fontSize: ".75rem", color: "var(--muted-l)", marginBottom: 12 }}>MXN · 2 versiones</div>
            <div style={{ fontSize: ".82rem", color: "var(--cream)", lineHeight: 1.6 }}>
              ✓ Las 2 versiones del demo<br/>
              ✓ Descarga MP3 de ambas<br/>
              ✓ Sin marca de agua<br/>
              ✓ Ahorra $149
            </div>
          </div>
        </div>

        <button
          onClick={onComenzar}
          className="btn btn-gold"
          style={{
            fontSize: "1.05rem",
            padding: "18px 36px",
            marginTop: 28,
          }}
        >
          🎵 EMPEZAR AHORA
        </button>
      </section>
    </div>
  );
}
