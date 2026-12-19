
import { useEffect } from "react";
import { useGLTF } from "@react-three/drei";

export default function AvatarInspector({ modelPath }) {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    const meshes = [];

    scene.traverse((object) => {
      if (!object.isMesh) return;

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      meshes.push({
        objet: object.name || "Sans nom",
        type: object.type,
        materiaux: materials
          .map((material) => material?.name || "Sans nom")
          .join(", "),
        textures: materials.some(
          (material) => Boolean(material?.map)
        ),
      });
    });

    console.log("=== INSPECTION DU MODÈLE DREX ===");
    console.table(meshes);
    console.log("Objets complets :", meshes);
  }, [scene]);

  return null;
}
