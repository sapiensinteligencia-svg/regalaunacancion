import { useState, useEffect, useRef } from "react";

const PLANES = {
  sencillo: {
    precio: 249,
    label: "1 VERSIÓN",
    descripcion: "Una versión completa de tu canción",
    incluye: ["Descarga MP3 de alta calidad", "Sin marca de agua", "Uso personal"],
  },
  doble: {
    precio: 349,
    label: "2 VERSIONES",
    descripcion: "Las dos versiones para tener ambas",
    incluye: ["Descarga MP3 de las 2 versiones", "Sin marca de agua", "Uso personal", "🔥 MÁS VALOR"],
    destacado: true,
    ahorro: "Ahorra $149 vs comprar por separado",
  },
};

export default function Preview({
  titulo,
  audios = [],
  email,
  protagonista,
  generoLabel,
  onComprar,
  onRegenerar,
  regenerando,
  puedeRegenerar = true,
}) {
  const [planActivo, setPlanActivo] = useState("doble");
  const [reproduciendo, setReproduciendo] = useState(null);
  const [error, setError] = useState("");
  const [mostrarPago, setMostrarPago] = useState(false);
  const paypalRef = useRef(null);
  const sdkCargado = useRef(false);

  useEffect(() => {
    if (sdkCargado.current) return;

    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
    if (!clientId) {
      console.error("VITE_PAYPAL_CLIENT_ID no configurado");
      return;
    }

    const scriptPrevio = document.querySelector('script[src*="paypal.com/sdk/js"]');
    if (scriptPrevio) scriptPrevio.remove();

    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=MXN&intent=capture&locale=es_MX`;
    script.async = true;
    script.onload = () => {
      sdkCargado.current = true;
      if (mostrarPago) renderizarPayPal();
    };
    script.onerror = () => setError("No se pudo cargar PayPal");
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (mostrarPago && window.paypal && paypalRef.current) {
      renderizarPayPal();
    }
  }, [planActivo, mostrarPago]);

  const renderizarPayPal = () => {
    if (!window.paypal || !paypalRef.current) return;
    paypalRef.current.innerHTML = "";

    try {
      window.paypal.Buttons({
        style: { layout: "vertical", color: "blue", shape: "pill", label: "pay", height: 50 },
        createOrder: async () => {
          setError("");
          const res = await fetch("/api/paypal-create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              planId: planActivo,
              email,
              protagonista,
              titulo,
              audioIds: audios.map(a => a.id),
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Error creando orden");
            throw new Error(data.error);
          }
          return data.orderId;
        },
        onApprove: async (data) => {
          try {
            const res = await fetch("/api/paypal-capture-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderId: data.orderID }),
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error);
            onComprar({ orderId: data.orderID, planId: planActivo, ...result });
          } catch (err) {
            setError(`Error procesando pago: ${err.message}`);
          }
        },
        onError: (err) => {
          console.error("PayPal error:", err);
          setError("Error con PayPal. Intenta de nuevo o usa WhatsApp.");
        },
        onCancel: () => setError(""),
      }).render(paypalRef.current);
    } catch (e) {
      console.error("Error renderizando PayPal:", e);
      setError("Error cargando PayPal");
    }
  };

  const togglePlay = (idx) => {
    if (reproduciendo === idx) {
      const audio = document.getElementById(`audio-${idx}`);
      if (audio) audio.pause();
      setReproduciendo(null);
    } else {
      if (reproduciendo !== null) {
        const prev = document.getElementById(`audio-${reproduciendo}`);
        if (prev) prev.pause();
      }
      const audio = document.getElementById(`audio-${idx}`);
      if (audio) audio.play();
      setReproduciendo(idx);
    }
  };

  return (
    <div className="screen" style={{ background: "var(--bg)", minHeight: "100vh", padding: "30px 16px 50px" }}>
      <div style={{ maxWidth: 540, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: "3rem", marginBottom: 8 }}>💜</div>
          <div style={{
            fontSize: ".72rem", letterSpacing: ".25em", color: "var(--accent)",
            textTransform: "uppercase", marginBottom: 8, fontWeight: 600,
          }}>TU CANCIÓN ESTÁ LISTA{generoLabel ? ` · ${generoLabel}` : ""}</div>
          <h1 className="font-serif" style={{
            fontSize: "1.7rem", color: "var(--cream)", lineHeight: 1.2, margin: 0,
          }}>"{titulo}"</h1>
        </div>

        {/* Audios */}
        <div style={{ marginBottom: 28 }}>
          <div style={{
            fontSize: ".72rem", letterSpacing: ".2em", color: "var(--muted)",
            textTransform: "uppercase", marginBottom: 10, textAlign: "center",
          }}>ESCUCHA LAS 2 VERSIONES</div>

          {audios.map((audio, idx) => (
            <div key={idx} className="card" style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <button onClick={() => togglePlay(idx)} style={{
                  width: 56, height: 56, borderRadius: "50%",
                  background: "var(--gradient-main)",
                  border: "none", cursor: "pointer", color: "white",
                  fontSize: "1.4rem", flexShrink: 0,
                }}>{reproduciendo === idx ? "⏸" : "▶"}</button>

                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: "var(--cream)", fontSize: ".95rem" }}>
                    Versión {idx + 1}
                  </div>
                  <div style={{ fontSize: ".78rem", color: "var(--muted-l)" }}>
                    Demo · 30 segundos
                  </div>
                </div>

                {audio.imageUrl && (
                  <img src={audio.imageUrl} alt="" style={{
                    width: 50, height: 50, borderRadius: 8, objectFit: "cover",
                  }} />
                )}
              </div>

              <audio
                id={`audio-${idx}`}
                src={audio.url}
                onEnded={() => setReproduciendo(null)}
                onPlay={() => {
                  const el = document.getElementById(`audio-${idx}`);
                  if (el) {
                    const stopAt30 = () => {
                      if (el.currentTime >= 30) {
                        el.pause();
                        el.currentTime = 0;
                        setReproduciendo(null);
                      }
                    };
                    el.addEventListener("timeupdate", stopAt30);
                  }
                }}
              />
            </div>
          ))}
        </div>

        {!mostrarPago ? (
          <>
            {/* PAQUETES */}
            <div style={{
              background: "var(--bg-card)",
              borderRadius: 16,
              padding: 18,
              border: "1px solid var(--border)",
              marginBottom: 18,
            }}>
              <div style={{
                textAlign: "center",
                fontSize: ".72rem",
                letterSpacing: ".2em",
                color: "var(--accent)",
                textTransform: "uppercase",
                marginBottom: 14,
                fontWeight: 600,
              }}>ELIGE TU PAQUETE</div>

              {Object.entries(PLANES).map(([id, plan]) => (
                <div
                  key={id}
                  onClick={() => setPlanActivo(id)}
                  style={{
                    marginBottom: 12,
                    cursor: "pointer",
                    background: planActivo === id ? "var(--gradient-soft)" : "var(--bg)",
                    border: planActivo === id ? "2px solid var(--accent)" : "1px solid var(--border)",
                    borderRadius: 14,
                    padding: 16,
                    position: "relative",
                    transition: "all .2s",
                  }}
                >
                  {plan.destacado && (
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
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: 700,
                        color: "var(--cream)",
                        fontSize: "1.05rem",
                        marginBottom: 4,
                      }}>{plan.label}</div>
                      <div style={{
                        fontSize: ".82rem",
                        color: "var(--muted-l)",
                        marginBottom: 8,
                      }}>{plan.descripcion}</div>

                      {plan.incluye && (
                        <div style={{ marginTop: 6 }}>
                          {plan.incluye.map((item, i) => (
                            <div key={i} style={{
                              fontSize: ".78rem",
                              color: "var(--cream)",
                              marginBottom: 2,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}>
                              <span style={{ color: "var(--accent)" }}>✓</span>
                              {item}
                            </div>
                          ))}
                        </div>
                      )}

                      {plan.ahorro && (
                        <div style={{
                          marginTop: 8,
                          fontSize: ".75rem",
                          color: "var(--accent-l)",
                          fontWeight: 600,
                        }}>💰 {plan.ahorro}</div>
                      )}
                    </div>

                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div className="font-serif" style={{
                        fontSize: "1.6rem",
                        color: "var(--accent)",
                        fontWeight: 700,
                        lineHeight: 1,
                      }}>${plan.precio}</div>
                      <div style={{
                        fontSize: ".7rem",
                        color: "var(--muted-l)",
                        marginTop: 2,
                      }}>MXN</div>
                    </div>
                  </div>

                  <div style={{
                    position: "absolute",
                    top: 14,
                    left: -8,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: planActivo === id ? "var(--accent)" : "transparent",
                    border: `2px solid ${planActivo === id ? "var(--accent)" : "var(--border-l)"}`,
                  }} />
                </div>
              ))}
            </div>

            <button
              onClick={() => setMostrarPago(true)}
              className="btn btn-gold btn-full"
              style={{
                fontSize: "1rem",
                padding: "18px 20px",
                marginBottom: 14,
              }}
            >
              CONTINUAR AL PAGO · ${PLANES[planActivo].precio} MXN →
            </button>
          </>
        ) : (
          <>
            <div style={{
              background: "var(--bg-card)",
              borderRadius: 16,
              padding: 20,
              border: "1px solid var(--accent)",
              marginBottom: 14,
            }}>
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <div style={{
                  fontSize: ".72rem",
                  color: "var(--muted)",
                  letterSpacing: ".15em",
                  marginBottom: 4,
                }}>TOTAL A PAGAR</div>
                <div className="font-serif" style={{
                  fontSize: "2.5rem",
                  background: "var(--gradient-main)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  fontWeight: 700,
                  lineHeight: 1,
                }}>${PLANES[planActivo].precio} MXN</div>
                <div style={{
                  fontSize: ".82rem",
                  color: "var(--cream)",
                  marginTop: 6,
                }}>{PLANES[planActivo].label} · {PLANES[planActivo].descripcion}</div>
              </div>

              {error && (
                <div style={{
                  background: "rgba(220, 50, 50, 0.1)",
                  border: "1px solid #dc3232",
                  color: "#ff6b6b",
                  padding: 12, borderRadius: 8, marginBottom: 14,
                  fontSize: ".85rem", textAlign: "center",
                }}>⚠️ {error}</div>
              )}

              <div ref={paypalRef} style={{ minHeight: 50 }}>
                {!window.paypal && (
                  <div style={{
                    textAlign: "center", color: "var(--muted)", padding: 20,
                    fontSize: ".85rem",
                  }}>Cargando opciones de pago...</div>
                )}
              </div>

              <div style={{
                fontSize: ".72rem",
                color: "var(--muted)",
                textAlign: "center",
                marginTop: 12,
                lineHeight: 1.5,
              }}>
                🔒 Pago seguro vía PayPal<br/>
                Acepta tarjeta sin necesidad de cuenta PayPal
              </div>
            </div>

            <button
              onClick={() => setMostrarPago(false)}
              style={{
                width: "100%",
                padding: 12,
                background: "transparent",
                border: "1px solid var(--border-l)",
                color: "var(--muted-l)",
                borderRadius: 100,
                cursor: "pointer",
                fontSize: ".85rem",
                marginBottom: 14,
              }}
            >← Cambiar paquete</button>
          </>
        )}

        {puedeRegenerar && !mostrarPago && (
          <button
            onClick={onRegenerar}
            disabled={regenerando}
            style={{
              width: "100%",
              padding: 14,
              background: "transparent",
              border: "1px solid var(--border-l)",
              color: "var(--muted-l)",
              borderRadius: 100,
              cursor: regenerando ? "wait" : "pointer",
              fontSize: ".88rem",
            }}
          >
            {regenerando ? "Generando nuevas versiones..." : "🔄 No me convencen, generar otras"}
          </button>
        )}

        <div style={{ textAlign: "center", marginTop: 18 }}>
          <a
            href="https://wa.me/5216182947048?text=Hola%2C%20tengo%20una%20pregunta%20sobre%20mi%20canci%C3%B3n"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--accent)", fontSize: ".82rem", textDecoration: "none" }}
          >💬 ¿Alguna pregunta? Hablemos por WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
