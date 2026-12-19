
import { useState } from "react";
import "./AvatarCustomizer.css";

const DEFAULT_AVATAR = {
  faceShape: "oval",
  skin: "#c58c69",
  hairStyle: "short",
  hairColor: "#34252c",
  eyeSize: 50,
  eyeColor: "#49372c",
  noseSize: 50,
  mouthSize: 50,
  outfit: "#b99aff",
};

const SKIN_COLORS = [
  "#f4d5ba", "#dbac88", "#c58c69",
  "#946044", "#633f32", "#39251f"
];

const HAIR_COLORS = [
  "#211a20", "#704633", "#bb8c55",
  "#e0b56e", "#8b4146"
];

const OUTFIT_COLORS = [
  "#b99aff", "#91baff", "#f2a5ca",
  "#f3c38f", "#8cb9a2"
];

function ColorPicker({ title, colors, value, onChange }) {
  return (
    <div className="customizer-field">
      <label>{title}</label>

      <div className="customizer-colors">
        {colors.map((color) => (
          <button
            key={color}
            type="button"
            className={
              value === color
                ? "color-choice selected"
                : "color-choice"
            }
            style={{ backgroundColor: color }}
            onClick={() => onChange(color)}
            aria-label={`${title} ${color}`}
            aria-pressed={value === color}
          />
        ))}
      </div>
    </div>
  );
}

function RangeControl({ title, value, onChange }) {
  return (
    <div className="customizer-field">
      <div className="customizer-range-label">
        <label>{title}</label>
        <span>{value}%</span>
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(event) =>
          onChange(Number(event.target.value))
        }
      />
    </div>
  );
}

function AvatarPreview({ avatar }) {
  const faceWidth = {
    oval: 51,
    round: 63,
    square: 57,
    long: 46
  }[avatar.faceShape];

  const faceHeight = {
    oval: 69,
    round: 60,
    square: 65,
    long: 79
  }[avatar.faceShape];

  const eyeRadius = 3 + avatar.eyeSize / 35;
  const noseWidth = avatar.noseSize / 11;
  const mouthWidth = 10 + avatar.mouthSize / 5;

  return (
    <svg
      viewBox="0 0 300 300"
      className="customizer-svg"
      role="img"
      aria-label="Aperçu de ton avatar personnalisé"
    >
      <defs>
        <radialGradient id="avatarGlow">
          <stop
            offset="0%"
            stopColor={avatar.outfit}
            stopOpacity="0.45"
          />
          <stop
            offset="100%"
            stopColor={avatar.outfit}
            stopOpacity="0"
          />
        </radialGradient>
      </defs>

      <circle
        cx="150"
        cy="145"
        r="135"
        fill="url(#avatarGlow)"
      />

      {/* Corps */}
      <path
        d="M45 300 Q55 210 120 205 L180 205 Q245 210 255 300Z"
        fill={avatar.outfit}
      />

      {/* Cou */}
      <path
        d="M132 177 L132 218 Q150 234 168 218 L168 177Z"
        fill={avatar.skin}
      />

      {/* Cheveux longs derrière le visage */}
      {avatar.hairStyle === "long" && (
        <path
          d="M94 115 Q83 28 150 30 Q217 28 206 115 L220 225 L80 225Z"
          fill={avatar.hairColor}
        />
      )}

      {/* Visage */}
      <ellipse
        cx="150"
        cy="128"
        rx={faceWidth}
        ry={faceHeight}
        fill={avatar.skin}
      />

      {/* Coiffure */}
      {avatar.hairStyle === "short" && (
        <path
          d="M99 115 L99 86 Q100 42 150 43 Q205 42 202 96 L200 115 Q180 85 153 88 Q125 106 99 115Z"
          fill={avatar.hairColor}
        />
      )}

      {avatar.hairStyle === "long" && (
        <path
          d="M99 113 L97 86 Q102 41 150 41 Q203 41 203 95 L201 115 Q175 84 151 88 Q125 102 99 113Z"
          fill={avatar.hairColor}
        />
      )}

      {avatar.hairStyle === "curly" && (
        <g fill={avatar.hairColor}>
          {[99, 120, 141, 162, 183, 202].map(
            (x, index) => (
              <circle
                key={index}
                cx={x}
                cy={75 - (index % 2) * 12}
                r="21"
              />
            )
          )}
        </g>
      )}

      {/* Sourcils */}
      <path
        d="M114 119 Q127 111 139 119"
        stroke={avatar.hairColor}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M161 119 Q174 111 186 119"
        stroke={avatar.hairColor}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />

      {/* Yeux */}
      <ellipse
        cx="128"
        cy="130"
        rx={eyeRadius}
        ry="5"
        fill={avatar.eyeColor}
      />
      <ellipse
        cx="172"
        cy="130"
        rx={eyeRadius}
        ry="5"
        fill={avatar.eyeColor}
      />

      {/* Nez */}
      <path
        d={`M150 137 l${-noseWidth} 20 q5 4 ${noseWidth * 2} 0`}
        fill="none"
        stroke="#865b4e"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Bouche */}
      <path
        d={`M${150 - mouthWidth} 174 Q150 187 ${150 + mouthWidth} 174`}
        stroke="#8b4855"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AvatarCustomizer({
  persona,
  initialAvatar,
  onBack,
  onSave
}) {
  const [avatar, setAvatar] = useState(() => ({
    ...DEFAULT_AVATAR,
    outfit: persona?.color || DEFAULT_AVATAR.outfit,
    ...initialAvatar
  }));

  const updateAvatar = (field, value) => {
    setAvatar((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  return (
    <main className="customizer-page">
      <div className="customizer-container">

        <button
          className="customizer-back"
          onClick={onBack}
        >
          ← Retour aux personnages
        </button>

        <div className="customizer-heading">
          <span>PERSONAMIRROR AI — AVATAR STUDIO</span>
          <h1>Crée ton propre visage.</h1>
          <p>
            Personnalise librement ton personnage.
            Tu peux modifier son apparence à tout moment.
          </p>
        </div>

        <div className="customizer-layout">

          <section className="customizer-preview">
            <span className="customizer-tag">
              APERÇU EN DIRECT
            </span>

            <AvatarPreview avatar={avatar} />

            <h2>{persona?.name || "Mon avatar"}</h2>

            <p>
              Un personnage imaginé et personnalisé par toi.
            </p>
          </section>

          <section className="customizer-panel">
            <h2>Personnalisation</h2>

            <div className="customizer-field">
              <label>Forme du visage</label>
              <select
                value={avatar.faceShape}
                onChange={(e) =>
                  updateAvatar("faceShape", e.target.value)
                }
              >
                <option value="oval">Ovale</option>
                <option value="round">Rond</option>
                <option value="square">Carré</option>
                <option value="long">Allongé</option>
              </select>
            </div>

            <ColorPicker
              title="Teint"
              colors={SKIN_COLORS}
              value={avatar.skin}
              onChange={(value) =>
                updateAvatar("skin", value)
              }
            />

            <div className="customizer-field">
              <label>Coiffure</label>
              <select
                value={avatar.hairStyle}
                onChange={(e) =>
                  updateAvatar("hairStyle", e.target.value)
                }
              >
                <option value="short">Cheveux courts</option>
                <option value="long">Cheveux longs</option>
                <option value="curly">Cheveux bouclés</option>
              </select>
            </div>

            <ColorPicker
              title="Couleur des cheveux"
              colors={HAIR_COLORS}
              value={avatar.hairColor}
              onChange={(value) =>
                updateAvatar("hairColor", value)
              }
            />

            <ColorPicker
              title="Couleur des yeux"
              colors={[
                "#49372c",
                "#34648c",
                "#56806a",
                "#8a7350"
              ]}
              value={avatar.eyeColor}
              onChange={(value) =>
                updateAvatar("eyeColor", value)
              }
            />

            <RangeControl
              title="Taille des yeux"
              value={avatar.eyeSize}
              onChange={(value) =>
                updateAvatar("eyeSize", value)
              }
            />

            <RangeControl
              title="Taille du nez"
              value={avatar.noseSize}
              onChange={(value) =>
                updateAvatar("noseSize", value)
              }
            />

            <RangeControl
              title="Largeur du sourire"
              value={avatar.mouthSize}
              onChange={(value) =>
                updateAvatar("mouthSize", value)
              }
            />

            <ColorPicker
              title="Vêtements"
              colors={OUTFIT_COLORS}
              value={avatar.outfit}
              onChange={(value) =>
                updateAvatar("outfit", value)
              }
            />

            <button
              className="customizer-save"
              onClick={() => onSave(avatar)}
            >
              Enregistrer mon avatar →
            </button>
          </section>

        </div>
      </div>
    </main>
  );
}

export default AvatarCustomizer;
