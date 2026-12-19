
import { useMemo } from "react";
import Avatar3D from "./3d/Avatar3D";
import { PERSONA_STYLES } from "../data/personaStyles";

const DEFAULT_PERSONA_STYLES = {
  future: {
    outfitColor: "#7861b8",
    accentColor: "#b99aff",
    outfitName: "Style visionnaire",
    expression: "confident",
    animation: "calm",
  },
  rational: {
    outfitColor: "#476a9e",
    accentColor: "#91baff",
    outfitName: "Style analytique",
    expression: "focused",
    animation: "thinking",
  },
  emotional: {
    outfitColor: "#d37d9c",
    accentColor: "#f2a5ca",
    outfitName: "Style empathique",
    expression: "gentle",
    animation: "breathing",
  },
  creative: {
    outfitColor: "#c18a58",
    accentColor: "#f3c38f",
    outfitName: "Style créatif",
    expression: "happy",
    animation: "expressive",
  },
};

export default function PersonaAvatar3D({
  personaId = "future",
  selectedModel,
  baseCustomization = {},
  visualStyle = {},
}) {
  const persona = useMemo(() => {
    return {
      ...DEFAULT_PERSONA_STYLES[personaId],
      ...(PERSONA_STYLES?.[personaId] || {}),
      ...visualStyle,
    };
  }, [personaId, visualStyle]);

  // Toujours utiliser le modèle choisi par l'utilisateur.
  const modelPath =
    baseCustomization?.modelPath ||
    selectedModel?.modelPath ||
    null;

  // L'identité de l'avatar reste identique.
  // Seul le style de l'agent peut changer.
  const customization = useMemo(
    () => ({
      skinColor: baseCustomization?.skinColor,
      hairColor: baseCustomization?.hairColor,
      eyeColor: baseCustomization?.eyeColor,

      outfitColor:
        persona.outfitColor ||
        baseCustomization?.outfitColor,

      expression: persona.expression,
      animation: persona.animation,
    }),
    [baseCustomization, persona]
  );

  return (
    <div
      className="persona-avatar-3d"
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
        borderRadius: "17px",
      }}
    >
      {modelPath ? (
        <Avatar3D
          key={`${personaId}-${modelPath}`}
          modelPath={modelPath}
          customization={customization}
          showControls={false}
          inspect={false}
          autoRotate={false}
        />
      ) : (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            padding: 20,
            color: "#d8c9f2",
            textAlign: "center",
          }}
        >
          Aucun avatar sélectionné.
        </div>
      )}

      <div
        style={{
          position: "absolute",
          top: 12,
          left: 12,
          right: 12,
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            display: "inline-block",
            padding: "7px 10px",
            borderRadius: "9px",
            background: "rgba(16, 12, 25, 0.88)",
            border: `1px solid ${
              persona.accentColor || "#b99aff"
            }55`,
            color:
              persona.accentColor || "#b99aff",
            fontSize: "11px",
            fontWeight: 700,
          }}
        >
          {persona.outfitName || "Style personnalisé"}
        </span>
      </div>
    </div>
  );
}
