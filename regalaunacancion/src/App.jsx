import { useState, useEffect } from "react";
import Landing from "./components/Landing.jsx";
import Chat from "./components/Chat.jsx";
import GeneroPicker from "./components/GeneroPicker.jsx";
import Estudio from "./components/Estudio.jsx";
import EmailGate from "./components/EmailGate.jsx";
import Generating from "./components/Generating.jsx";
import Preview from "./components/Preview.jsx";
import Success from "./components/Success.jsx";
import { getGenero } from "./lib/generos.js";

const SCREENS = {
  LANDING: "landing",
  CHAT: "chat",
  GENERO: "genero",
  GENERATING_LETRA: "generating_letra",
  ESTUDIO: "estudio",
  EMAIL: "email",
  GENERATING_AUDIO: "generating_audio",
  PREVIEW: "preview",
  SUCCESS: "success",
  ERROR: "error",
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.LANDING);
  const [data, setData] = useState({
    email: "",
    protagonista: "",
    dedicador: "",
    historia: "",
    extras: "",
    genero: "balada",
    generoLabel: "Balada",
    sunoStyle: "",
    titulo: "",
    letra: "",
    audios: [],
    audioIds: [],
    orderId: "",
    planId: "doble",
  });
  const [error, setError] = useState("");
  const [yaRegenero, setYaRegenero] = useState(false);
  const [regenerando, setRegenerando] = useState(false);

  // Detectar regreso desde PayPal
  useEffect(() => {
    const url = new URL(window.location.href);
    const screenParam = url.searchParams.get("screen");
    if (screenParam === "success") {
      setScreen(SCREENS.SUCCESS);
      window.history.replaceState({}, "", "/");
    } else if (screenParam === "cancel") {
      window.history.replaceState({}, "", "/");
    }
  }, []);

  // ───── HANDLERS ─────

  const handleComenzar = () => setScreen(SCREENS.CHAT);

  // 1. Chat completa → Va al picker de género
  const handleChatCompletar = (datosChat) => {
    setData(d => ({ ...d, ...datosChat }));
    setScreen(SCREENS.GENERO);
  };

  // 2. Género seleccionado → Genera letra
  const handleGeneroSeleccionado = async (genero) => {
    setData(d => ({
      ...d,
      genero: genero.id,
      generoLabel: genero.label,
      sunoStyle: genero.sunoStyle,
    }));

    setScreen(SCREENS.GENERATING_LETRA);

    try {
      const letraRes = await fetch("/api/lyrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          historia: data.historia,
          extras: data.extras,
          genero: genero.id,
          generoLabel: genero.label,
        })
      });
      const letraData = await letraRes.json();
      if (!letraRes.ok || letraData.error) {
        throw new Error(letraData.mensaje || letraData.error || "Error generando letra");
      }
      setData(d => ({ ...d, titulo: letraData.titulo, letra: letraData.letra }));
      setScreen(SCREENS.ESTUDIO);
    } catch (err) {
      setError(err.message);
      setScreen(SCREENS.ERROR);
    }
  };

  // 3. Letra autorizada → Popup email
  const handleAutorizarLetra = () => {
    setScreen(SCREENS.EMAIL);
  };

  // 4. Email recibido → Genera audio
  const handleEmailContinuar = async ({ email }) => {
    setData(d => ({ ...d, email }));
    setScreen(SCREENS.GENERATING_AUDIO);

    fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tipo: "inicio_generacion",
        email,
        titulo: data.titulo,
      })
    }).catch(() => {});

    try {
      const generoObj = getGenero(data.genero);
      const genRes = await fetch("/api/suno-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: data.titulo,
          letra: data.letra,
          sunoStyle: data.sunoStyle || generoObj.sunoStyle,
        })
      });
      const genData = await genRes.json();
      if (!genRes.ok) throw new Error(genData.error || "Error generando audio");

      const taskIds = genData.taskIds;
      setData(d => ({ ...d, audioIds: taskIds }));

      let intentos = 0;
      const MAX_INTENTOS = 40;

      const verificar = async () => {
        intentos++;
        const sRes = await fetch("/api/suno-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskIds })
        });
        const sData = await sRes.json();

        if (sData.ready && sData.audios?.length > 0) {
          setData(d => ({ ...d, audios: sData.audios }));
          setScreen(SCREENS.PREVIEW);

          fetch("/api/notify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tipo: "demos_listos",
              email,
              titulo: data.titulo,
              link: window.location.href,
            })
          }).catch(() => {});

          return;
        }
        if (intentos >= MAX_INTENTOS) {
          throw new Error("La generación tardó más de lo esperado. Por favor recarga la página, tus demos se enviarán por correo cuando estén listos.");
        }
        setTimeout(verificar, 6000);
      };
      setTimeout(verificar, 8000);
    } catch (err) {
      setError(err.message);
      setScreen(SCREENS.ERROR);
    }
  };

  const handleRegenerar = async () => {
    if (yaRegenero) return;
    setRegenerando(true);
    setYaRegenero(true);

    try {
      const generoObj = getGenero(data.genero);
      const genRes = await fetch("/api/suno-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titulo: data.titulo,
          letra: data.letra,
          sunoStyle: data.sunoStyle || generoObj.sunoStyle,
        })
      });
      const genData = await genRes.json();
      if (!genRes.ok) throw new Error(genData.error);

      const taskIds = genData.taskIds;
      setScreen(SCREENS.GENERATING_AUDIO);

      let intentos = 0;
      const verificar = async () => {
        intentos++;
        const sRes = await fetch("/api/suno-status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskIds })
        });
        const sData = await sRes.json();
        if (sData.ready && sData.audios?.length > 0) {
          setData(d => ({ ...d, audios: sData.audios, audioIds: taskIds }));
          setScreen(SCREENS.PREVIEW);
          setRegenerando(false);
          return;
        }
        if (intentos >= 40) throw new Error("Tardó demasiado");
        setTimeout(verificar, 6000);
      };
      setTimeout(verificar, 8000);
    } catch (err) {
      setError(err.message);
      setRegenerando(false);
      setScreen(SCREENS.ERROR);
    }
  };

  const handleComprar = (resultado) => {
    setData(d => ({
      ...d,
      orderId: resultado.orderId,
      planId: resultado.planId,
    }));
    setScreen(SCREENS.SUCCESS);
  };

  const reiniciar = () => {
    setScreen(SCREENS.LANDING);
    setError("");
    setYaRegenero(false);
  };

  return (
    <>
      {screen === SCREENS.LANDING && <Landing onComenzar={handleComenzar} />}

      {screen === SCREENS.CHAT && (
        <Chat onCompletar={handleChatCompletar} onAtras={() => setScreen(SCREENS.LANDING)} />
      )}

      {screen === SCREENS.GENERO && (
        <GeneroPicker
          onSeleccionar={handleGeneroSeleccionado}
          onAtras={() => setScreen(SCREENS.CHAT)}
        />
      )}

      {screen === SCREENS.GENERATING_LETRA && (
        <Generating pasoActual="letra" generoLabel={data.generoLabel} />
      )}

      {screen === SCREENS.ESTUDIO && (
        <Estudio
          titulo={data.titulo}
          letra={data.letra}
          generoLabel={data.generoLabel}
          onAutorizar={handleAutorizarLetra}
          onCancelar={() => setScreen(SCREENS.CHAT)}
        />
      )}

      {screen === SCREENS.EMAIL && (
        <EmailGate
          titulo={data.titulo}
          onContinuar={handleEmailContinuar}
          onAtras={() => setScreen(SCREENS.ESTUDIO)}
        />
      )}

      {screen === SCREENS.GENERATING_AUDIO && (
        <Generating pasoActual="audio" email={data.email} generoLabel={data.generoLabel} />
      )}

      {screen === SCREENS.PREVIEW && (
        <Preview
          titulo={data.titulo}
          audios={data.audios}
          email={data.email}
          protagonista={data.protagonista}
          generoLabel={data.generoLabel}
          onComprar={handleComprar}
          onRegenerar={handleRegenerar}
          regenerando={regenerando}
          puedeRegenerar={!yaRegenero}
        />
      )}

      {screen === SCREENS.SUCCESS && (
        <Success
          titulo={data.titulo}
          audios={data.audios}
          plan={data.planId}
          email={data.email}
        />
      )}

      {screen === SCREENS.ERROR && (
        <div className="screen flex items-center justify-center" style={{
          background: "var(--bg)", padding: 20,
        }}>
          <div className="card-gold" style={{ maxWidth: 460, textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>⚠️</div>
            <h2 className="font-serif" style={{
              fontSize: "1.4rem", color: "var(--cream)", marginBottom: 12,
            }}>Algo no salió bien</h2>
            <p style={{ color: "var(--muted-l)", marginBottom: 20, fontSize: ".9rem", lineHeight: 1.5 }}>
              {error || "Hubo un problema. Intenta de nuevo."}
            </p>
            <button className="btn btn-gold btn-full" onClick={reiniciar}>
              Empezar de nuevo
            </button>
            <a
              href="https://wa.me/5216182947048"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-wa btn-full"
              style={{ marginTop: 10 }}
            >💬 Ayuda por WhatsApp</a>
          </div>
        </div>
      )}

      {/* WhatsApp flotante */}
      {![SCREENS.GENERATING_LETRA, SCREENS.GENERATING_AUDIO, SCREENS.CHAT].includes(screen) && (
        <a
          href="https://wa.me/5216182947048?text=Hola%2C%20tengo%20una%20pregunta%20sobre%20mi%20canci%C3%B3n"
          target="_blank"
          rel="noopener noreferrer"
          className="wa-fab"
          aria-label="WhatsApp"
        >💬</a>
      )}
    </>
  );
}
