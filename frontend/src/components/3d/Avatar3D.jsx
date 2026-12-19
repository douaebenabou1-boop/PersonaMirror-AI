
import "./Avatar3D.css";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";

import AvatarInspector from "./AvatarInspector";

const DEFAULT_CUSTOMIZATION = {
  skinColor: "#c58b68",
  hairColor: "#38251d",
  eyeColor: "#634832",
  outfitColor: "#29212f",
};

/* =====================================
   IDENTIFICATION DES MATÉRIAUX
===================================== */

function getMaterialCategory(objectName, materialName) {
  const name = `${objectName} ${materialName}`.toLowerCase();

  // Protéger les détails du visage.
  if (
    /eyelash|eyebrow|brow|lip|mouth|teeth|tongue|pupil|sclera|cornea|eyelid|lash/.test(
      name
    )
  ) {
    return null;
  }

  if (/iris/.test(name)) {
    return "eyeColor";
  }

  if (/hair|cheveux/.test(name)) {
    return "hairColor";
  }

  if (/skin|body|face|head/.test(name)) {
    return "skinColor";
  }

  if (
    /outfit|cloth|jacket|shirt|suit|dress|pants|trousers/.test(
      name
    )
  ) {
    return "outfitColor";
  }

  return null;
}

/* =====================================
   MODÈLE 3D
===================================== */

function Character({
  modelPath,
  customization,
  onBounds,
}) {
  const { scene, animations = [] } = useGLTF(modelPath);
  const mixerRef = useRef(null);

  const { character, offset, bounds } = useMemo(() => {
    // Préserver correctement les squelettes
    // et les personnages animés.
    const clonedScene = cloneSkeleton(scene);

    clonedScene.traverse((object) => {
      if (!object.isMesh || !object.material) return;

      const cloneMaterial = (material) => {
        const copy = material.clone();

        if (copy.color) {
          copy.userData.originalColor =
            copy.color.clone();
        }

        return copy;
      };

      object.material = Array.isArray(object.material)
        ? object.material.map(cloneMaterial)
        : cloneMaterial(object.material);

      object.frustumCulled = false;
    });

    clonedScene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(
      clonedScene
    );

    if (box.isEmpty()) {
      return {
        character: clonedScene,
        offset: [0, 0, 0],
        bounds: {
          width: 1,
          height: 2,
          depth: 1,
        },
      };
    }

    const center = box.getCenter(
      new THREE.Vector3()
    );

    const size = box.getSize(
      new THREE.Vector3()
    );

    return {
      character: clonedScene,
      offset: [
        -center.x,
        -center.y,
        -center.z,
      ],
      bounds: {
        width: Math.max(size.x, 0.01),
        height: Math.max(size.y, 0.01),
        depth: Math.max(size.z, 0.01),
      },
    };
  }, [scene]);

  // Utiliser uniquement les animations
  // réellement présentes dans le GLB.
  useEffect(() => {
    if (!animations.length || !customization?.animation) return;

    const requested = String(
      customization.animation
    ).toLowerCase();

    const aliases = {
      calm: ["idle", "breath", "stand"],
      thinking: ["think", "idle"],
      breathing: ["breath", "idle"],
      expressive: ["talk", "gesture", "wave", "idle"],
    };

    const candidates = [
      requested,
      ...(aliases[requested] || []),
    ];

    const clip = candidates
      .map((word) =>
        animations.find((a) =>
          a.name.toLowerCase().includes(word)
        )
      )
      .find(Boolean);

    if (!clip) return;

    const mixer = new THREE.AnimationMixer(character);
    mixerRef.current = mixer;

    const action = mixer.clipAction(clip);
    action.reset().play();

    return () => {
      action.stop();
      mixer.stopAllAction();
      mixer.uncacheRoot(character);
      mixerRef.current = null;
    };
  }, [
    animations,
    character,
    customization?.animation,
  ]);

  useFrame((_, delta) => {
    mixerRef.current?.update(Math.min(delta, 0.05));
  });

  useEffect(() => {
    onBounds(bounds);
  }, [bounds, onBounds]);

  /* =====================================
     PERSONNALISATION DES COULEURS
  ===================================== */

  useEffect(() => {
    const colors = {
      ...DEFAULT_CUSTOMIZATION,
      ...customization,
    };

    character.traverse((object) => {
      if (!object.isMesh || !object.material) {
        return;
      }

      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      materials.forEach((material) => {
        if (!material.color) return;

        const category = getMaterialCategory(
          object.name,
          material.name
        );

        const originalColor =
          material.userData.originalColor;

        if (!originalColor) return;

        // Repartir de la couleur originale.
        material.color.copy(originalColor);

        if (!category || !colors[category]) {
          material.needsUpdate = true;
          return;
        }

        // Conserver les textures pour protéger
        // les détails du visage et des vêtements.
        if (material.map) {
          material.needsUpdate = true;
          return;
        }

        // Modifier uniquement les matériaux
        // compatibles avec une recoloration.
        material.color.set(colors[category]);
        material.needsUpdate = true;
      });
    });
  }, [character, customization]);

  /* =====================================
     EXPRESSIONS FACIALES
  ===================================== */

  useEffect(() => {
    const expression = String(
      customization?.expression || ""
    ).toLowerCase();

    const patterns = {
      happy: /smile|happy|joy/i,
      gentle: /smile|happy|joy/i,
      confident: /smile|happy|joy/i,
      focused: /browdown|frown|concentrat/i,
    };

    character.traverse((object) => {
      if (
        !object.isMesh ||
        !object.morphTargetDictionary ||
        !object.morphTargetInfluences
      ) {
        return;
      }

      for (const [name, index] of Object.entries(
        object.morphTargetDictionary
      )) {
        if (
          /smile|happy|joy|browdown|frown|concentrat/i.test(
            name
          )
        ) {
          object.morphTargetInfluences[index] =
            patterns[expression]?.test(name)
              ? expression === "gentle"
                ? 0.45
                : 0.65
              : 0;
        }
      }
    });
  }, [character, customization?.expression]);

  return (
    <group position={offset}>
      <primitive object={character} />
    </group>
  );
}

/* =====================================
   CAMÉRA AUTOMATIQUE
===================================== */

function CameraRig({
  bounds,
  view,
  resetVersion,
  rotating,
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef(null);

  const framing = useMemo(() => {
    if (!bounds) return null;

    const aspect = Math.max(
      size.width / Math.max(size.height, 1),
      0.1
    );

    const verticalFov =
      THREE.MathUtils.degToRad(camera.fov);

    const horizontalFov =
      2 *
      Math.atan(
        Math.tan(verticalFov / 2) * aspect
      );

    const height = bounds.height;
    const width = bounds.width;
    const depth = bounds.depth;

    // Vue corps entier.
    const bodyDistance =
      Math.max(
        height /
          (2 * Math.tan(verticalFov / 2)),
        width /
          (2 * Math.tan(horizontalFov / 2))
      ) *
        1.45 +
      depth / 2;

    // Vue rapprochée du visage.
    const faceHeight = height * 0.28;

    const faceWidth = Math.min(
      width,
      height * 0.34
    );

    const faceDistance =
      Math.max(
        faceHeight /
          (2 * Math.tan(verticalFov / 2)),
        faceWidth /
          (2 * Math.tan(horizontalFov / 2))
      ) *
        1.7 +
      depth / 2;

    return {
      bodyDistance,
      faceDistance,
      faceTargetY: height * 0.36,
    };
  }, [
    bounds,
    camera.fov,
    size.width,
    size.height,
  ]);

  useEffect(() => {
    if (!framing || !controlsRef.current) {
      return;
    }

    const controls = controlsRef.current;

    const targetY =
      view === "face"
        ? framing.faceTargetY
        : 0;

    const distance =
      view === "face"
        ? framing.faceDistance
        : framing.bodyDistance;

    controls.target.set(0, targetY, 0);

    camera.position.set(
      0,
      targetY,
      distance
    );

    controls.minDistance = Math.max(
      framing.bodyDistance * 0.1,
      0.05
    );

    controls.maxDistance =
      framing.bodyDistance * 4;

    camera.near = Math.max(
      framing.bodyDistance / 1000,
      0.001
    );

    camera.far = Math.max(
      framing.bodyDistance * 50,
      100
    );

    camera.updateProjectionMatrix();
    controls.update();
  }, [
    camera,
    framing,
    view,
    resetVersion,
  ]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableRotate
      enableZoom
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      autoRotate={rotating}
      autoRotateSpeed={0.65}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={(5 * Math.PI) / 6}
    />
  );
}

/* =====================================
   GESTION DES ERREURS
===================================== */

class AvatarErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error(
      "Erreur Avatar3D :",
      error,
      info
    );
  }

  render() {
    if (this.state.error) {
      return (
        <div className="avatar3d-error">
          <strong>
            Impossible de charger cet avatar.
          </strong>

          <span>
            {this.state.error.message}
          </span>
        </div>
      );
    }

    return this.props.children;
  }
}

/* =====================================
   COMPOSANT PRINCIPAL
===================================== */

export default function Avatar3D({
  modelPath = "/avatars/men/Hoodie Character.glb",
  customization = {},
  showControls = true,
  inspect = false,
  autoRotate = false,
  accentColor = null,
}) {
  const [view, setView] = useState("body");

  const [rotating, setRotating] =
    useState(autoRotate);

  const [bounds, setBounds] =
    useState(null);

  const [resetVersion, setResetVersion] =
    useState(0);

  const handleBounds = useCallback((value) => {
    setBounds(value);
  }, []);

  // Réinitialisation lors d'un changement d'avatar.
  useEffect(() => {
    setView("body");
    setBounds(null);
    setRotating(autoRotate);

    setResetVersion(
      (value) => value + 1
    );
  }, [modelPath, autoRotate]);

  const changeView = (nextView) => {
    setView(nextView);

    setResetVersion(
      (value) => value + 1
    );
  };

  const resetCamera = () => {
    setView("body");
    setRotating(false);

    setResetVersion(
      (value) => value + 1
    );
  };

  return (
    <div className="avatar3d-studio">
      <div className="avatar3d-aura" />

      <div className="avatar3d-scene">
        <AvatarErrorBoundary key={modelPath}>
          <Canvas
            camera={{
              position: [0, 0, 5],
              fov: 35,
              near: 0.001,
              far: 1000,
            }}
            gl={{
              antialias: true,
              alpha: true,
            }}
          >
            {/* Éclairage naturel pour
                préserver les détails du visage */}

            <ambientLight intensity={0.65} />

            <hemisphereLight
              args={[
                "#e5e9ff",
                "#392b45",
                0.8,
              ]}
            />

            <directionalLight
              position={[3, 5, 6]}
              intensity={1.7}
              color="#ffffff"
            />

            <directionalLight
              position={[-4, 2, 3]}
              intensity={0.65}
              color={accentColor || "#e8c7ff"}
            />

            <directionalLight
              position={[0, 3, -4]}
              intensity={0.8}
              color="#ffffff"
            />

            <Suspense fallback={null}>
              <Character
                key={modelPath}
                modelPath={modelPath}
                customization={customization}
                onBounds={handleBounds}
              />

              {inspect && (
                <AvatarInspector
                  modelPath={modelPath}
                />
              )}
            </Suspense>

            <CameraRig
              bounds={bounds}
              view={view}
              resetVersion={resetVersion}
              rotating={rotating}
            />
          </Canvas>
        </AvatarErrorBoundary>
      </div>

      {showControls && (
        <div className="avatar3d-controls">
          <button
            type="button"
            className={
              view === "body" ? "active" : ""
            }
            onClick={() =>
              changeView("body")
            }
          >
            Corps entier
          </button>

          <button
            type="button"
            className={
              view === "face" ? "active" : ""
            }
            onClick={() =>
              changeView("face")
            }
          >
            Visage
          </button>

          <button
            type="button"
            className={
              rotating ? "active" : ""
            }
            onClick={() =>
              setRotating(
                (value) => !value
              )
            }
          >
            {rotating
              ? "Arrêter la rotation"
              : "Rotation"}
          </button>

          <button
            type="button"
            onClick={resetCamera}
          >
            Réinitialiser
          </button>
        </div>
      )}
    </div>
  );
}
