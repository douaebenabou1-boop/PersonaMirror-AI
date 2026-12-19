
import Avatar3D from "../components/3d/Avatar3D";

export default function Avatar3DTest({ onBack }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#0b0913",
        color: "white",
        padding: "35px 20px",
        textAlign: "center",
      }}
    >
      <h1>Mon premier avatar 3D</h1>

      <p>
        Fais tourner ton personnage avec la souris.
      </p>

      <div
        style={{
          maxWidth: "650px",
          margin: "30px auto",
        }}
      >
        <Avatar3D
          modelPath="/avatars/drex/scene.gltf"
        />
      </div>

      <button
        onClick={onBack}
        style={{
          padding: "12px 25px",
          borderRadius: "12px",
          border: "none",
          background: "#c8a4ed",
          cursor: "pointer",
        }}
      >
        ← Retour
      </button>
    </main>
  );
}
