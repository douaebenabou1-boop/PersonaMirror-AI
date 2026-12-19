import { lazy, Suspense, useEffect, useRef, useState } from "react";

import Welcome from "./pages/Welcome";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Personas from "./pages/Personas";
import PersonaChat from "./pages/PersonaChat";
import AvatarGallery from "./components/AvatarGallery";
const AvatarCustomizer3D = lazy(() => import("./components/AvatarCustomizer3D"));

const API_URL = import.meta.env.VITE_API_URL || "";

const TOKEN_KEY = "personamirror_token";
const USER_KEY = "personamirror_user";

const AVATARS = {
  neo: "NÉO",
  alex: "ALEX",
  max: "MAX",
  luna: "LUNA",
  nova: "NOVA",
  maya: "MAYA",
};

function buildAvatar(id) {
  const avatarId = String(id || "").trim().toLowerCase();

  if (!Object.prototype.hasOwnProperty.call(AVATARS, avatarId)) {
    return null;
  }

  return {
    id: avatarId,
    name: AVATARS[avatarId],
    image: `/avatars/portraits/${avatarId}.png`,
  };
}

export default function App() {
  const [page, setPage] = useState("welcome");
  const [user, setUser] = useState(null);

  const [profileId, setProfileId] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);
  const [avatarCustomization, setAvatarCustomization] =
    useState(null);
  const [selectedPersona, setSelectedPersona] = useState(null);
  const [requestedSessionId, setRequestedSessionId] = useState(null);

  const [checkingSession, setCheckingSession] = useState(true);
  const [avatarError, setAvatarError] = useState("");
  const savingAvatarRef = useRef(false);

  // ==========================================
  // RESTAURER LE COMPTE UTILISATEUR
  // ==========================================

  const restoreUser = (authenticatedUser) => {
    const avatar = buildAvatar(authenticatedUser?.avatar_id);

    setUser(authenticatedUser);
    setSelectedModel(avatar);
    setSelectedPersona(null);
    setAvatarError("");

    sessionStorage.setItem(
      USER_KEY,
      JSON.stringify(authenticatedUser)
    );

    // Compte existant : accès direct aux quatre agents IA.
    // Le questionnaire reste réservé aux nouvelles inscriptions.
    setPage("personas");
  };

  // ==========================================
  // RESTAURER LA SESSION
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const token = sessionStorage.getItem(TOKEN_KEY);

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Session invalide ou expirée.");
        }

        const account = await response.json();

        if (!cancelled) {
          restoreUser(account);
        }
      } catch (error) {
        console.error(
          "[App] Erreur de restauration :",
          error
        );

        if (!cancelled) {
          sessionStorage.removeItem(TOKEN_KEY);
          sessionStorage.removeItem(USER_KEY);

          setUser(null);
          setSelectedModel(null);
          setSelectedPersona(null);
          setPage("auth");
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    };

    restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // CONNEXION / INSCRIPTION
  // ==========================================

  const handleAuthenticated = async (
    authenticatedUser,
    isNewAccount = false
  ) => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      setPage("auth");
      return;
    }

    setCheckingSession(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Impossible de récupérer le compte."
        );
      }

      const account = await response.json();

      if (isNewAccount) {
        setUser(account);

        sessionStorage.setItem(
          USER_KEY,
          JSON.stringify(account)
        );

        setProfileId(null);
        setSelectedModel(null);
        setAvatarCustomization(null);
        setSelectedPersona(null);
        setAvatarError("");

        // Nouveau compte :
        // questionnaire → avatar → facettes
        setPage("onboarding");
      } else {
        // Ancien compte :
        // facettes directement si avatar enregistré
        restoreUser(account);
      }
    } catch (error) {
      console.error(
        "[App] Erreur d'authentification :",
        error
      );

      setPage("auth");
    } finally {
      setCheckingSession(false);
    }
  };

  // ==========================================
  // QUESTIONNAIRE
  // ==========================================

  const handleOnboardingComplete = (id) => {
    setProfileId(id);
    setPage("gallery");
  };

  // ==========================================
  // SÉLECTION DE L'AVATAR
  // ==========================================

  const handleAvatarSelect = (avatar) => {
    console.log(
      "[App] Avatar reçu depuis la galerie :",
      avatar
    );

    if (savingAvatarRef.current) {
      return;
    }

    const selectedAvatar = buildAvatar(avatar?.id);

    if (!selectedAvatar) {
      console.error(
        "[App] Avatar non reconnu :",
        avatar
      );

      setAvatarError("Avatar invalide.");
      return;
    }

    // Mémoriser immédiatement le choix
    setSelectedModel({
      ...avatar,
      ...selectedAvatar,
    });

    setSelectedPersona(null);
    setAvatarError("");

    // IMPORTANT :
    // Naviguer immédiatement vers la page suivante.
    // La sauvegarde ne doit pas bloquer la navigation.

    if (avatar?.modelPath) {
      setAvatarCustomization(null);
      setPage("avatar");
    } else {
      setPage("personas");
    }

    console.log(
      "[App] Navigation vers les facettes déclenchée."
    );

    // Sauvegarde en arrière-plan pendant que
    // l'utilisateur consulte ses facettes.
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      console.error(
        "[App] Sauvegarde impossible : token absent."
      );
      return;
    }

    savingAvatarRef.current = true;

    fetch(`${API_URL}/api/auth/avatar`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        avatar_id: selectedAvatar.id,
      }),
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            typeof data.detail === "string"
              ? data.detail
              : `Erreur HTTP ${response.status}`
          );
        }

        if (data.avatar_id !== selectedAvatar.id) {
          throw new Error(
            "Le serveur n'a pas confirmé l'avatar."
          );
        }

        return data;
      })
      .then((updatedUser) => {
        setUser(updatedUser);

        sessionStorage.setItem(
          USER_KEY,
          JSON.stringify(updatedUser)
        );

        console.log(
          "[App] Avatar sauvegardé :",
          updatedUser.avatar_id
        );
      })
      .catch((error) => {
        console.error(
          "[App] Échec de sauvegarde de l'avatar :",
          error
        );
      })
      .finally(() => {
        savingAvatarRef.current = false;
      });
  };

  // ==========================================
  // PERSONNALISATION 3D
  // ==========================================

  const handleAvatarSave = (customization) => {
    setAvatarCustomization(customization);

    setSelectedModel((previous) => ({
      ...previous,
      ...customization,
    }));

    setPage("personas");
  };

  // ==========================================
  // SÉLECTION D'UN AGENT
  // ==========================================

  const handlePersonaSelect = (personaId) => {
    setRequestedSessionId(null);
    setSelectedPersona(personaId);
    setPage("chat");
  };

  const handleOpenConversation = (personaId, sessionId = null) => {
    setRequestedSessionId(sessionId);
    setSelectedPersona(personaId);
    setPage("chat");
  };

  // ==========================================
  // DÉCONNEXION
  // ==========================================

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    setUser(null);
    setProfileId(null);
    setSelectedModel(null);
    setAvatarCustomization(null);
    setSelectedPersona(null);
    setAvatarError("");

    setPage("auth");
  };

  // ==========================================
  // CHARGEMENT
  // ==========================================

  if (checkingSession) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050c20",
          color: "#ffffff",
        }}
      >
        ✦ Chargement de PersonaMirror AI...
      </div>
    );
  }

  // ==========================================
  // ACCUEIL
  // ==========================================

  if (page === "welcome") {
    return (
      <Welcome
        onStart={() => setPage("auth")}
      />
    );
  }

  // ==========================================
  // AUTHENTIFICATION
  // ==========================================

  if (page === "auth" || !user) {
    return (
      <Auth
        onBack={() => setPage("welcome")}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  // ==========================================
  // FAISONS CONNAISSANCE
  // ==========================================

  if (page === "onboarding") {
    return (
      <Onboarding
        onBack={() => setPage("auth")}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  // ==========================================
  // GALERIE DES AVATARS
  // ==========================================

  if (page === "gallery") {
    return (
      <>
        {avatarError && (
          <div
            role="alert"
            style={{
              padding: "12px 16px",
              background: "#381b39",
              color: "#ffd5e8",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            {avatarError}
          </div>
        )}

        <AvatarGallery
          onBack={() => setPage("onboarding")}
          onSelect={handleAvatarSelect}
        />
      </>
    );
  }

  // ==========================================
  // PERSONNALISATION 3D
  // ==========================================

  if (page === "avatar") {
    return (
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#050c20", color: "white", display: "grid", placeItems: "center" }}>Chargement de votre avatar 3D...</div>}>
        <AvatarCustomizer3D
          key={selectedModel?.modelPath || "avatar"}
          selectedModel={selectedModel}
          initialAvatar={avatarCustomization}
          onBack={() => setPage("gallery")}
          onSave={handleAvatarSave}
        />
      </Suspense>
    );
  }

  // ==========================================
  // INTERFACE DES QUATRE FACETTES
  // ==========================================

  if (page === "personas") {
    return (
      <Personas
        selectedModel={selectedModel}
        baseCustomization={avatarCustomization}
        user={user}
        onBack={() => setPage("gallery")}
        onSelect={handlePersonaSelect}
        onOpenConversation={handleOpenConversation}
        onLogout={handleLogout}
      />
    );
  }

  // ==========================================
  // CONVERSATION IA
  // ==========================================

  if (page === "chat" && selectedPersona) {
    return (
      <PersonaChat
        key={selectedPersona}
        personaId={selectedPersona}
        initialConversationSessionId={requestedSessionId}
        onBack={() => setPage("personas")}
        user={user}
        profileId={profileId}
        selectedModel={selectedModel}
        avatarCustomization={avatarCustomization}
        onLogout={handleLogout}
      />
    );
  }

  return null;
}