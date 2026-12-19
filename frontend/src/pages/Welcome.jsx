
import { useRef } from "react";
import "./Welcome.css";

const personas = [
  {
    id: "future",
    name: "Moi du futur",
    subtitle: "Vision",
    symbol: "✧",
    image: "/personas/future.png",
  },
  {
    id: "rational",
    name: "Moi rationnel",
    subtitle: "Logique",
    symbol: "◇",
    image: "/personas/rational.png",
  },
  {
    id: "emotional",
    name: "Moi émotionnel",
    subtitle: "Écoute",
    symbol: "♡",
    image: "/personas/emotional.png",
  },
  {
    id: "creative",
    name: "Moi créatif",
    subtitle: "Imagination",
    symbol: "✺",
    image: "/personas/creative.png",
  },
];

function PersonaPortrait({ persona }) {
  return (
    <div className="hero-persona-icon">
      <img
        src={persona.image}
        alt=""
        className="hero-persona-image"
        onError={(event) => {
          event.currentTarget.style.display = "none";

          const fallback =
            event.currentTarget.nextElementSibling;

          if (fallback) {
            fallback.style.display = "grid";
          }
        }}
      />
      <span className="hero-persona-fallback">
        {persona.symbol}
      </span>
    </div>
  );
}

function Welcome({ onStart }) {
  const dialogRef = useRef(null);

  const openConcept = () => {
    dialogRef.current?.showModal();
  };

  const closeConcept = () => {
    dialogRef.current?.close();
  };

  return (
    <div className="welcome-page">
      <div className="welcome-stars" aria-hidden="true" />
      <div className="welcome-glow welcome-glow-one" aria-hidden="true" />
      <div className="welcome-glow welcome-glow-two" aria-hidden="true" />

      <nav className="welcome-nav">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>
            PersonaMirror <span className="brand-ai">AI</span>
          </span>
        </div>

        <div className="welcome-nav-links">
          <span>Accueil</span>
          <button
            type="button"
            className="welcome-concept-link"
            onClick={openConcept}
          >
            Le concept
          </button>
        </div>

        <button
          type="button"
          className="welcome-nav-button"
          onClick={onStart}
        >
          Se connecter
        </button>
      </nav>

      <main className="welcome-main">
        <section className="welcome-hero">
          <div className="welcome-hero-text">
            <div className="welcome-badge">
              <span className="badge-sparkle">✦</span>
              PLUS QU'UNE IA, UNE RENCONTRE AVEC TOI-MÊME
            </div>

            <h1>
              Et si tu pouvais
              <br />
              rencontrer les
              <br />
              <span>différentes versions</span>
              <br />
              <span>de toi-même ?</span>
            </h1>

            <p className="welcome-description">
              Une expérience interactive pour mieux te
              comprendre, explorer tes possibilités et
              réfléchir à tes choix à travers quatre
              perspectives intelligentes.
            </p>

            <div className="welcome-actions">
              <button
                type="button"
                className="start-button"
                onClick={onStart}
              >
                Commencer l'aventure <span>→</span>
              </button>

              <button
                type="button"
                className="discover-button"
                onClick={openConcept}
              >
                Découvrir
              </button>
            </div>

            <div className="welcome-stats">
              <div>
                <strong>4</strong>
                <span>Personas IA</span>
              </div>
              <div>
                <strong>1</strong>
                <span>Toi</span>
              </div>
              <div>
                <strong>∞</strong>
                <span>Possibilités</span>
              </div>
            </div>
          </div>

          <div className="welcome-hero-visual">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <div className="hero-orbit orbit-three" />

            <div className="orbit-dot orbit-dot-one" />
            <div className="orbit-dot orbit-dot-two" />

            <div className="hero-planet planet-one" />
            <div className="hero-planet planet-two" />
            <div className="hero-planet planet-three" />

            
<div className="hero-core hero-core-duo">
  <img
    src="/personas/toi-duo.png"
    alt="Deux avatars représentant l'utilisateur"
    className="hero-duo-image"
  />
  <div className="hero-duo-label">
    <strong>TOI</strong>
    <span>Au centre de ton univers</span>
  </div>
</div>


            {personas.map((persona) => (
              <div
                key={persona.id}
                className={`hero-persona hero-${persona.id}`}
              >
                <PersonaPortrait persona={persona} />
                <strong>{persona.name}</strong>
                <span>{persona.subtitle}</span>
              </div>
            ))}

            <div className="hero-visual-caption">
              Different minds.
              <br />
              <span>Same you.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="welcome-footer">
        <span>✦ PersonaMirror AI</span>
        <span>© 2026 · Different minds, same you.</span>
      </footer>

      <dialog
        ref={dialogRef}
        className="welcome-dialog"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeConcept();
          }
        }}
      >
        <button
          type="button"
          className="dialog-close"
          onClick={closeConcept}
          aria-label="Fermer"
        >
          ✕
        </button>

        <span className="dialog-symbol">✦</span>

        <h2>Quatre regards. Une seule personne.</h2>

        <p>
          PersonaMirror AI est un espace interactif
          qui t'aide à explorer tes idées avec quatre
          perspectives : future, rationnelle,
          émotionnelle et créative.
        </p>

        <p>
          L'intelligence artificielle ne décide pas
          à ta place. Elle t'accompagne dans
          ta réflexion personnelle.
        </p>

        <button
          type="button"
          className="start-button"
          onClick={() => {
            closeConcept();
            onStart();
          }}
        >
          Commencer mon exploration →
        </button>
      </dialog>
    </div>
  );
}

export default Welcome;
