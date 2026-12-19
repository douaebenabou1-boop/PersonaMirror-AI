import { useEffect, useState } from "react";
import "./Personas.css";
import ProfileUniverse from "./ProfileUniverse";
import PersonaSettings from "./PersonaSettings";
import MirrorMadness from "./MirrorMadness";

// ==========================================
// LES QUATRE PERSONNALITÉS
// ==========================================

const PERSONAS = [
  {
    id: "future",
    name: "Moi du futur",
    subtitle: "Te guide avec vision",
    description: "Je t'aide à construire la meilleure version de toi.",
    accent: "#54a8ff",
    icon: "✦",
  },
  {
    id: "rational",
    name: "Moi rationnel",
    subtitle: "Analyse avec logique",
    description: "Je t'aide à prendre des décisions claires.",
    accent: "#b17aff",
    icon: "◇",
  },
  {
    id: "emotional",
    name: "Moi émotionnel",
    subtitle: "T'écoute avec bienveillance",
    description: "Je t'aide à comprendre ce que tu ressens.",
    accent: "#f27bcb",
    icon: "♡",
  },
  {
    id: "creative",
    name: "Moi créatif",
    subtitle: "T'ouvre de nouvelles perspectives",
    description: "Je t'aide à explorer des idées originales.",
    accent: "#658dff",
    icon: "✧",
  },
];

// ==========================================
// MENU LATÉRAL
// ==========================================

const MENU = [
  { id: "home", label: "Accueil", icon: "⌂" },
  { id: "personas", label: "Mes personas", icon: "♧" },
  { id: "conversations", label: "Mes conversations", icon: "▣" },
  { id: "madness", label: "Mirror Quest 🪞", icon: "✦" },
  { id: "profile", label: "Mon profil", icon: "♙" },
  { id: "avatar", label: "Mon avatar", icon: "◎" },
  { id: "settings", label: "Paramètres", icon: "⚙" },
];

// ==========================================
// AVATARS DISPONIBLES
// ==========================================

const AVAILABLE_AVATARS = [
  "neo",
  "alex",
  "max",
  "luna",
  "nova",
  "maya",
];

// ==========================================
// COMPOSANT IMAGE AVEC FALLBACK
// ==========================================

function PersonaPortrait({
  avatarId,
  avatarName,
  avatarImage,
  persona,
}) {
  // Exemple :
  // /avatars/portraits/neo/neo_future.png

  const personaImage =
    `/avatars/portraits/${avatarId}/${avatarId}_${persona.id}.png`;

  return (
    <img
      key={`${avatarId}-${persona.id}`}
      src={personaImage}
      alt={`${avatarName} — ${persona.name}`}
      className="mirror-persona-image"
      onError={(event) => {
        const image = event.currentTarget;

        // Si la variante n'existe pas,
        // afficher le portrait original.
        if (!image.dataset.fallback) {
          image.dataset.fallback = "true";
          image.src = avatarImage;
        }
      }}
    />
  );
}

// ==========================================
// PAGE PRINCIPALE
// ==========================================

export default function Personas({
  selectedModel,
  onBack,
  onSelect,
  onLogout,
  onOpenConversation,
  user,
}) {
  const [search, setSearch] = useState("");
  const [activeMenu, setActiveMenu] = useState("home");

  const [savedConversations, setSavedConversations] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    if (activeMenu !== "conversations" || !user?.id) return;
    let cancelled = false;

    async function loadHistory() {
      setHistoryLoading(true);
      setHistoryError("");
      const combined = new Map();
      const ids = ["future", "rational", "emotional", "creative"];

      // Conversations déjà conservées dans le navigateur
      for (const persona of ids) {
        try {
          const key = `personamirror_chats_${user.id}_${persona}`;
          const local = JSON.parse(localStorage.getItem(key) || "[]");
          if (!Array.isArray(local)) continue;
          for (const chat of local) {
            if (!chat.messages?.some((m) => m.role === "user")) continue;
            const id = chat.sessionId || chat.id;
            combined.set(id, {
              id, persona,
              title: chat.title || "Conversation",
              createdAt: chat.createdAt || Date.now(),
              sessionId: chat.sessionId || null,
            });
          }
        } catch (error) {
          console.error("Historique local :", error);
        }
      }

      // Conversations du compte sauvegardées dans SQLite
      const token = sessionStorage.getItem("personamirror_token");
      if (token) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL || ""}/api/conversations`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);
          const data = await response.json();
          for (const chat of data.conversations || []) {
            if (!ids.includes(chat.persona)) continue;
            const existing = combined.get(chat.id);
            combined.set(chat.id, {
              id: chat.id,
              persona: chat.persona,
              title: existing?.title || "Conversation",
              createdAt: existing?.createdAt ||
                (chat.created_at ? new Date(chat.created_at).getTime() : Date.now()),
              sessionId: chat.id,
            });
          }
        } catch (error) {
          if (!cancelled) setHistoryError(
            "Historique serveur indisponible : les conversations locales restent visibles."
          );
        }
      }

      if (!cancelled) {
        setSavedConversations(
          [...combined.values()].sort((a, b) => b.createdAt - a.createdAt)
        );
        setHistoryLoading(false);
      }
    }

    loadHistory();
    return () => { cancelled = true; };
  }, [activeMenu, user?.id]);

  // ==========================================
  // AVATAR SÉLECTIONNÉ
  // ==========================================

  const selectedAvatarId =
    selectedModel?.id?.toLowerCase() || "neo";

  const avatarId = AVAILABLE_AVATARS.includes(
    selectedAvatarId
  )
    ? selectedAvatarId
    : "neo";

  const avatarName =
    selectedModel?.name || "Néo";

  const avatarImage =
    selectedModel?.image ||
    `/avatars/portraits/${avatarId}.png`;

  // ==========================================
  // UTILISATEUR
  // ==========================================

  const firstName =
    user?.first_name ||
    user?.firstName ||
    user?.name?.split(" ")[0] ||
    "toi";

  // ==========================================
  // RECHERCHE
  // ==========================================

  const filteredPersonas = PERSONAS.filter((persona) =>
    `${persona.name} ${persona.subtitle}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleMenuClick = (item) => {
    if (item.id === "avatar") {
      onBack?.();
      return;
    }

    setActiveMenu(item.id);
  };

  // ==========================================
  // INTERFACE
  // ==========================================

  return (
    <div className="mirror-dashboard">

      {/* =====================================
          BARRE LATÉRALE
      ===================================== */}

      <aside className="mirror-sidebar">

        <div className="mirror-logo">
          <div className="mirror-logo-icon">
            ✦
          </div>

          <span>
            PersonaMirror <b>AI</b>
          </span>
        </div>

        <nav className="mirror-navigation">
          {MENU.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mirror-nav-link ${
                activeMenu === item.id ? "active" : ""
              }`}
              onClick={() => handleMenuClick(item)}
              title={item.label}
            >
              <span className="mirror-nav-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* UTILISATEUR */}

        <div className="mirror-sidebar-bottom">

          <div className="mirror-user">

            <img
              src={avatarImage}
              alt={avatarName}
            />

            <div>
              <strong>{firstName}</strong>
              <span>Mon espace personnel</span>
            </div>

            <span className="mirror-user-settings">
              ⚙
            </span>
          </div>

          <button
            type="button"
            className="mirror-logout"
            onClick={onLogout}
            disabled={!onLogout}
          >
            ⇥ Déconnexion
          </button>

        </div>
      </aside>

      {/* =====================================
          CONTENU PRINCIPAL
      ===================================== */}

      <main className="mirror-main">

        <div
          className="mirror-stars"
          aria-hidden="true"
        />

        <div
          className="mirror-horizon"
          aria-hidden="true"
        />

        {/* EN-TÊTE */}

        {activeMenu !== "madness" && <header className="mirror-topbar">

          <div className="mirror-welcome">

            <div className="mirror-welcome-avatar">
              <img
                src={avatarImage}
                alt={avatarName}
              />
            </div>

            <div>
              <h1>
                Bonjour, {firstName} ! 👋
              </h1>

              <p>
                Bienvenue dans ton univers PersonaMirror.
              </p>

              <span>
                Choisis un persona pour commencer une
                nouvelle conversation.
              </span>
            </div>

          </div>

          <div className="mirror-topbar-actions">

            <div className="mirror-search">
              <span>⌕</span>

              <input
                type="search"
                placeholder="Rechercher une personnalité..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <button
              className="mirror-notification"
              type="button"
              aria-label="Notifications"
              title="Notifications — prochainement"
              disabled
            >
              ♧
            </button>

          </div>
        </header>}

        {activeMenu === "conversations" && (
          <section className="mirror-content">
            <div className="mirror-section-heading">
              <h2>Mes conversations</h2>
              <p>Retrouve tes échanges avec tes quatre personas.</p>
              {historyLoading && <p>Chargement des conversations...</p>}
              {historyError && <p role="status">{historyError}</p>}
              {!historyLoading && savedConversations.length === 0 && (
                <p>Aucune conversation enregistrée pour ce compte.</p>
              )}
              <div style={{ display: "grid", gap: 12, marginTop: 24 }}>
                {savedConversations.map((conversation) => {
                  const agent = PERSONAS.find((p) => p.id === conversation.persona);
                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      onClick={() => onOpenConversation?.(conversation.persona, conversation.sessionId)}
                      style={{
                        textAlign: "left", padding: "18px 22px",
                        border: "1px solid rgba(160,170,230,.25)",
                        borderRadius: 16, background: "rgba(18,25,55,.65)",
                        color: "inherit", cursor: "pointer",
                      }}
                    >
                      <strong>{agent?.icon || "✦"} {conversation.title}</strong>
                      <div style={{ marginTop: 7, opacity: .8 }}>
                        {agent?.name || conversation.persona} ·{" "}
                        {new Date(conversation.createdAt).toLocaleDateString("fr-FR")}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {activeMenu === "madness" && <MirrorMadness user={user} onSelectPersona={onSelect} />}

        {activeMenu === "profile" && (
          <ProfileUniverse
            user={user}
            avatarImage={avatarImage}
            avatarName={avatarName}
            onOpenConversations={() => setActiveMenu("conversations")}
            onOpenAvatar={() => onBack?.()}
          />
        )}

        {activeMenu === "settings" && (
          <PersonaSettings
            user={user}
            onOpenAvatar={() => onBack?.()}
            onOpenConversations={() => setActiveMenu("conversations")}
          />
        )}

        {(activeMenu === "home" || activeMenu === "personas") && (
          <>
        {/* =====================================
            LES QUATRE PERSONNALITÉS
        ===================================== */}

        <section className="mirror-content">

          <div className="mirror-section-heading">

            <span>
              ✦ DÉCOUVRE TES QUATRE FACETTES
            </span>

            <h2>
              Explore les différentes versions de toi.
            </h2>

            <p>
              Une seule identité, quatre façons
              de voir le monde.
            </p>

          </div>

          <div className="mirror-personas-grid">

            {filteredPersonas.map((persona) => (

              <article
                key={persona.id}
                className={`mirror-persona-card mirror-${persona.id}`}
                style={{
                  "--persona-accent": persona.accent,
                }}
              >

                {/* PORTRAIT PERSONNALISÉ */}

                <div className="mirror-card-visual">

                  <div className="mirror-card-halo" />

                  <PersonaPortrait
                    avatarId={avatarId}
                    avatarName={avatarName}
                    avatarImage={avatarImage}
                    persona={persona}
                  />

                  <div className="mirror-image-overlay" />

                </div>

                {/* INFORMATIONS DE L'AGENT */}

                <div className="mirror-card-details">

                  <span className="mirror-card-icon">
                    {persona.icon}
                  </span>

                  <h3>
                    {persona.name}
                  </h3>

                  <p className="mirror-persona-subtitle">
                    {persona.subtitle}
                  </p>

                  <button
                    type="button"
                    className="mirror-discuss-button"
                    onClick={() =>
                      onSelect?.(persona.id)
                    }
                  >
                    Discuter <span>→</span>
                  </button>

                  <p className="mirror-persona-description">
                    “{persona.description}”
                  </p>

                </div>

              </article>

            ))}

          </div>

          {/* AUCUN RÉSULTAT */}

          {filteredPersonas.length === 0 && (
            <p className="mirror-no-results">
              Aucune personnalité trouvée.
            </p>
          )}

          {/* SIGNATURE */}

          <div className="mirror-bottom-caption">
            ✦ PERSONAMIRROR AI — DIFFERENT MINDS,
            SAME YOU ✦
          </div>

        </section>
          </>
        )}

      </main>

    </div>
  );
}