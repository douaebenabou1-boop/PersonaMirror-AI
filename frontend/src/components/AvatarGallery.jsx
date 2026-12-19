import { useState } from "react";
import "./AvatarGallery.css";

const AVATARS = [
  {
    id: "neo",
    name: "NÉO",
    category: "Masculin",
    gender: "male",
    description: "Un esprit moderne, curieux et équilibré.",
    image: "/avatars/portraits/neo.png",
    color: "#8cb7ff",
    symbol: "✦",
  },
  {
    id: "alex",
    name: "ALEX",
    category: "Masculin",
    gender: "male",
    description: "Un esprit intellectuel, analytique et réfléchi.",
    image: "/avatars/portraits/alex.png",
    color: "#a6a1ff",
    symbol: "◆",
  },
  {
    id: "max",
    name: "MAX",
    category: "Masculin",
    gender: "male",
    description: "Une personnalité audacieuse, créative et énergique.",
    image: "/avatars/portraits/max.png",
    color: "#b58aff",
    symbol: "⚡",
  },
  {
    id: "luna",
    name: "LUNA",
    category: "Féminin",
    gender: "female",
    description: "Une personnalité élégante, inspirante et ambitieuse.",
    image: "/avatars/portraits/luna.png",
    color: "#ee9edb",
    symbol: "✿",
  },
  {
    id: "nova",
    name: "NOVA",
    category: "Féminin",
    gender: "female",
    description: "Une exploratrice futuriste, créative et audacieuse.",
    image: "/avatars/portraits/nova.png",
    color: "#78baff",
    symbol: "✧",
  },
  {
    id: "maya",
    name: "MAYA",
    category: "Féminin",
    gender: "female",
    description: "Une personnalité naturelle, bienveillante et authentique.",
    image: "/avatars/portraits/maya.png",
    color: "#edacb8",
    symbol: "❀",
  },
];

export default function AvatarGallery({ onBack, onSelect }) {
  const [selectedId, setSelectedId] = useState("neo");
  const [filter, setFilter] = useState("all");

  const selectedAvatar =
    AVATARS.find((avatar) => avatar.id === selectedId) ||
    AVATARS[0];

  const visibleAvatars = AVATARS.filter(
    (avatar) => filter === "all" || avatar.gender === filter
  );

  const handleContinue = () => {
    console.log(
      "[AvatarGallery] Avatar sélectionné :",
      selectedAvatar
    );

    if (typeof onSelect !== "function") {
      console.error(
        "[AvatarGallery] La fonction onSelect est absente."
      );
      return;
    }

    onSelect(selectedAvatar);
  };

  return (
    <main className="avatar-gallery-page">
      <div className="gallery-stars" aria-hidden="true" />
      <div className="gallery-glow gallery-glow-one" />
      <div className="gallery-glow gallery-glow-two" />

      <div className="avatar-gallery-container">
        <header className="gallery-header">
          <div className="gallery-brand">
            <span className="gallery-brand-icon">✦</span>
            <span>
              PersonaMirror <em>AI</em>
            </span>
          </div>

          <button
            type="button"
            className="gallery-back"
            onClick={onBack}
          >
            ← Étape précédente
          </button>
        </header>

        <div className="gallery-heading">
          <span className="gallery-eyebrow">
            ✦ CHOISIS TON ALTER EGO
          </span>

          <h1>
            Trouve ton <span>avatar.</span>
          </h1>

          <p>
            Choisis le personnage qui te correspond.
            Il t'accompagnera à travers les quatre
            facettes de ta personnalité.
          </p>
        </div>

        <div className="gallery-layout">
          <section className="gallery-preview">
            <div className="gallery-preview-top">
              <span className="gallery-preview-label">
                ✦ APERÇU DE TON AVATAR
              </span>

              <span className="gallery-live-badge">
                ✦ PORTRAIT
              </span>
            </div>

            <div className="gallery-avatar-canvas">
              <div className="gallery-preview-orbit orbit-one" />
              <div className="gallery-preview-orbit orbit-two" />
              <div className="gallery-preview-light" />

              <div className="gallery-illustrated-preview">
                <img
                  key={selectedAvatar.id}
                  src={selectedAvatar.image}
                  alt={`Portrait de ${selectedAvatar.name}`}
                  className="gallery-preview-image"
                />
              </div>
            </div>

            <div className="gallery-avatar-details">
              <div>
                <span className="gallery-small-label">
                  PERSONNAGE SÉLECTIONNÉ
                </span>

                <h2>{selectedAvatar.name}</h2>
                <p>{selectedAvatar.description}</p>
              </div>

              <span className="gallery-category">
                {selectedAvatar.category}
              </span>
            </div>
          </section>

          <section className="gallery-options">
            <div className="gallery-options-header">
              <span className="gallery-small-label">
                ✦ AVATAR LIBRARY
              </span>

              <h2>À chacun son univers.</h2>

              <p>
                Sélectionne ton personnage pour découvrir
                tes quatre facettes.
              </p>
            </div>

            <div className="gallery-filters">
              {[
                ["all", "Tous"],
                ["female", "Femme"],
                ["male", "Homme"],
              ].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={filter === value ? "active" : ""}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="gallery-grid">
              {visibleAvatars.map((avatar) => (
                <button
                  type="button"
                  key={avatar.id}
                  className={
                    selectedId === avatar.id
                      ? "gallery-option selected"
                      : "gallery-option"
                  }
                  onClick={() => setSelectedId(avatar.id)}
                >
                  <span className="gallery-option-portrait">
                    <img
                      src={avatar.image}
                      alt={avatar.name}
                      loading="lazy"
                    />
                  </span>

                  <strong>{avatar.name}</strong>
                  <small>{avatar.category}</small>

                  {selectedId === avatar.id && (
                    <span className="gallery-selected-check">
                      ✓
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="gallery-selection-info">
              <span className="gallery-selection-icon">
                ✧
              </span>

              <p>
                Tu as choisi{" "}
                <strong>{selectedAvatar.name}</strong>.
                Cet avatar représentera ton identité
                dans PersonaMirror AI.
              </p>
            </div>

            <button
              type="button"
              className="gallery-confirm"
              onClick={handleContinue}
            >
              Découvrir mes quatre facettes
              <span>→</span>
            </button>

            <p className="gallery-note">
              ✦ Un avatar, quatre personnalités,
              une seule identité.
            </p>
          </section>
        </div>

        <footer className="gallery-footer">
          <span>✦ PersonaMirror AI</span>
          <span>© 2026 · Different minds, same you.</span>
        </footer>
      </div>
    </main>
  );
}