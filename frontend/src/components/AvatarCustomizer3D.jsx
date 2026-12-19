
import { useEffect, useState } from "react";
import Avatar3D from "./3d/Avatar3D";
import "./AvatarCustomizer3D.css";

const DEFAULT_COLORS = {
  skinColor: "#c58b68",
  hairColor: "#38251d",
  eyeColor: "#634832",
  outfitColor: "#29212f",
};

const TABS = [
  { id: "hair", label: "Cheveux", icon: "✦" },
  { id: "outfits", label: "Tenues", icon: "◇" },
  { id: "colors", label: "Couleurs", icon: "◈" },
  { id: "accessories", label: "Accessoires", icon: "✧" },
];

const COLOR_OPTIONS = [
  {
    key: "skinColor",
    label: "Teint",
    colors: [
      "#f0c5a5",
      "#d9a27d",
      "#c58b68",
      "#936348",
      "#5e3c30",
    ],
  },
  {
    key: "hairColor",
    label: "Cheveux",
    colors: [
      "#201719",
      "#38251d",
      "#79513a",
      "#b98759",
      "#d9b8e9",
    ],
  },
  {
    key: "eyeColor",
    label: "Yeux",
    colors: [
      "#634832",
      "#32788c",
      "#4b8058",
      "#9a7453",
      "#7773bb",
    ],
  },
  {
    key: "outfitColor",
    label: "Vêtements",
    colors: [
      "#29212f",
      "#5367a4",
      "#9c65b6",
      "#d37d9c",
      "#e3d7ef",
    ],
  },
];

function getColors(avatar) {
  return {
    skinColor:
      avatar?.skinColor || DEFAULT_COLORS.skinColor,
    hairColor:
      avatar?.hairColor || DEFAULT_COLORS.hairColor,
    eyeColor:
      avatar?.eyeColor || DEFAULT_COLORS.eyeColor,
    outfitColor:
      avatar?.outfitColor || DEFAULT_COLORS.outfitColor,
  };
}

export default function AvatarCustomizer3D({
  selectedModel,
  selectedAvatar,
  initialAvatar,
  onBack,
  onSave,
}) {
  const [activeTab, setActiveTab] = useState("colors");

  // Priorité absolue au personnage choisi dans la galerie.
  const chosenAvatar =
    selectedModel || selectedAvatar || initialAvatar || null;

  const modelPath =
    typeof chosenAvatar === "string"
      ? chosenAvatar
      : chosenAvatar?.modelPath || null;

  const modelName =
    typeof chosenAvatar === "object"
      ? chosenAvatar?.name || "Mon avatar"
      : "Mon avatar";

  const modelCategory =
    typeof chosenAvatar === "object"
      ? chosenAvatar?.category || "Personnage 3D"
      : "Personnage 3D";

  const [customization, setCustomization] = useState(() => {
    const savedAvatar =
      initialAvatar?.modelPath === modelPath
        ? initialAvatar
        : null;

    return getColors(savedAvatar);
  });

  // Restaurer les couleurs seulement si le modèle change.
  useEffect(() => {
    const savedAvatar =
      initialAvatar?.modelPath === modelPath
        ? initialAvatar
        : null;

    setCustomization(getColors(savedAvatar));
  }, [modelPath]);

  // Diagnostic : vérifier l'avatar réellement reçu.
  useEffect(() => {
    console.log("AVATAR REÇU PAR LE STUDIO :", chosenAvatar);
    console.log("MODÈLE 3D UTILISÉ :", modelPath);
  }, [chosenAvatar, modelPath]);

  const changeColor = (key, value) => {
    setCustomization((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const renderColorControls = (
    options = COLOR_OPTIONS
  ) => (
    <div className="pm-color-groups">
      {options.map((option) => (
        <div
          className="pm-color-group"
          key={option.key}
        >
          <div className="pm-color-group-heading">
            <span>{option.label}</span>

            <input
              type="color"
              value={customization[option.key]}
              onChange={(event) =>
                changeColor(
                  option.key,
                  event.target.value
                )
              }
              aria-label={option.label}
            />
          </div>

          <div className="pm-color-swatches">
            {option.colors.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                aria-label={`${option.label} ${color}`}
                className={
                  customization[option.key] === color
                    ? "pm-swatch selected"
                    : "pm-swatch"
                }
                style={{ backgroundColor: color }}
                onClick={() =>
                  changeColor(option.key, color)
                }
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderPanel = () => {
    if (activeTab === "hair") {
      return (
        <>
          <span className="pm-eyebrow">
            ✦ COIFFURE
          </span>

          <h2>Exprime ton style.</h2>

          <p className="pm-muted">
            Personnalise la couleur des cheveux
            de {modelName}.
          </p>

          {renderColorControls(
            COLOR_OPTIONS.filter(
              (item) => item.key === "hairColor"
            )
          )}

          <div className="pm-info">
            Les coupes interchangeables nécessitent
            des éléments 3D compatibles.
          </div>
        </>
      );
    }

    if (activeTab === "outfits") {
      return (
        <>
          <span className="pm-eyebrow">
            ✦ STYLE VESTIMENTAIRE
          </span>

          <h2>Ton univers, ton look.</h2>

          <p className="pm-muted">
            Personnalise la couleur des vêtements
            de {modelName}.
          </p>

          {renderColorControls(
            COLOR_OPTIONS.filter(
              (item) => item.key === "outfitColor"
            )
          )}

          <div className="pm-info">
            Le changement de tenue nécessite des
            vêtements 3D compatibles avec cet avatar.
          </div>
        </>
      );
    }

    if (activeTab === "colors") {
      return (
        <>
          <span className="pm-eyebrow">
            ✦ PERSONNALISATION
          </span>

          <h2>À ton image.</h2>

          <p className="pm-muted">
            Personnalise les couleurs de ton avatar.
          </p>

          {renderColorControls()}
        </>
      );
    }

    return (
      <>
        <span className="pm-eyebrow">
          ✦ ACCESSOIRES
        </span>

        <h2>La touche finale.</h2>

        <p className="pm-muted">
          Ajoute une touche personnelle à ton personnage.
        </p>

        <div className="pm-accessory-placeholder">
          <span>✧</span>
          <strong>Bientôt disponible</strong>
          <small>
            Lunettes, sacs et accessoires 3D.
          </small>
        </div>
      </>
    );
  };

  const saveAvatar = () => {
    if (!modelPath) {
      console.error("Aucun avatar à enregistrer.");
      return;
    }

    const finalAvatar = {
      ...customization,
      id: chosenAvatar?.id || null,
      name: modelName,
      category: modelCategory,
      modelPath,
    };

    console.log("AVATAR ENREGISTRÉ :", finalAvatar);

    onSave?.(finalAvatar);
  };

  return (
    <main className="pm-studio">
      <div className="pm-studio-shell">
        <header className="pm-topbar">
          <div className="pm-brand">
            <span className="pm-brand-icon">✦</span>

            <strong>
              PersonaMirror <em>AI</em>
            </strong>
          </div>

          <button
            type="button"
            className="pm-back"
            onClick={onBack}
          >
            ← Retour à la galerie
          </button>
        </header>

        <div className="pm-heading">
          <div>
            <span className="pm-eyebrow">
              ✦ PERSONAMIRROR AVATAR STUDIO
            </span>

            <h1>
              Personnalise <span>{modelName}.</span>
            </h1>
          </div>

          <p>Crée un avatar qui te ressemble.</p>
        </div>

        <nav
          className="pm-tabs"
          aria-label="Personnalisation"
        >
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              className={
                activeTab === tab.id ? "active" : ""
              }
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>{" "}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="pm-workspace">
          <aside className="pm-panel">
            {renderPanel()}
          </aside>

          <section className="pm-stage">
            <span className="pm-stage-label">
              ✦ APERÇU EN TEMPS RÉEL
            </span>

            <div className="pm-stage-glow" />

            <div className="pm-avatar-view">
              {modelPath ? (
                <Avatar3D
                  key={modelPath}
                  modelPath={modelPath}
                  customization={customization}
                  showControls={true}
                  inspect={false}
                />
              ) : (
                <div className="pm-info">
                  Aucun avatar sélectionné.
                  Retourne à la galerie pour choisir
                  ton personnage.
                </div>
              )}
            </div>

            <div className="pm-avatar-caption">
              <strong>{modelName}</strong>

              <span>
                {modelCategory} · Fais glisser pour
                faire tourner ton avatar.
              </span>
            </div>
          </section>

          <aside className="pm-quick-colors">
            <span className="pm-eyebrow">
              ✦ COLORS
            </span>

            {COLOR_OPTIONS.map((item) => (
              <label
                key={item.key}
                className="pm-quick-color"
              >
                <input
                  type="color"
                  value={customization[item.key]}
                  onChange={(event) =>
                    changeColor(
                      item.key,
                      event.target.value
                    )
                  }
                  aria-label={item.label}
                />

                <small>{item.label}</small>
              </label>
            ))}
          </aside>
        </div>

        <footer className="pm-bottom">
          <button
            type="button"
            className="pm-back"
            onClick={onBack}
          >
            ← Retour
          </button>

          <span>
            ✦ Un personnage, une infinité de possibilités.
          </span>

          <button
            type="button"
            className="pm-save"
            onClick={saveAvatar}
            disabled={!modelPath}
          >
            Enregistrer mon avatar →
          </button>
        </footer>
      </div>
    </main>
  );
}
