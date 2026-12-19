import { useEffect, useRef, useState } from "react";
import { PERSONA_STYLES } from "../data/personaStyles";
import "./PersonaChat.css";

const API_URL = import.meta.env.VITE_API_URL || "";
const PERSONAS = {
  future: {
    name: "Moi du futur",
    subtitle: "Vision, ambition et évolution",
    color: "#52a8ff",
    icon: "✦",
    greeting:
      "Bonjour ! Je suis une version possible de toi dans le futur. Quel objectif aimerais-tu atteindre ?",
    suggestions: [
      "Aide-moi à construire mon avenir",
      "Comment atteindre mes objectifs ?",
      "Imaginons ma vie dans cinq ans",
    ],
  },

  rational: {
    name: "Moi rationnel",
    subtitle: "Analyse avec logique et réalisme",
    color: "#aa78ff",
    icon: "◇",
    greeting:
      "Bonjour ! Examinons ensemble ta situation avec logique et clarté. Qu'aimerais-tu analyser ?",
    suggestions: [
      "Aide-moi à prendre une décision",
      "Analyse les avantages et les risques",
      "Organisons mes priorités",
    ],
  },

  emotional: {
    name: "Moi émotionnel",
    subtitle: "Écoute, douceur et compréhension",
    color: "#f176c7",
    icon: "♡",
    greeting:
      "Bonjour ! Cet espace est là pour accueillir ce que tu ressens. De quoi aimerais-tu parler ?",
    suggestions: [
      "J'aimerais parler de ma journée",
      "Aide-moi à comprendre mes émotions",
      "J'ai besoin de prendre du recul",
    ],
  },

  creative: {
    name: "Moi créatif",
    subtitle: "Imagination, idées et inspiration",
    color: "#668bff",
    icon: "✧",
    greeting:
      "Bonjour ! Et si nous regardions les choses autrement ? Quelle idée aimerais-tu explorer ?",
    suggestions: [
      "Trouvons une idée originale",
      "Aide-moi à créer un projet",
      "Surprends-moi avec une nouvelle perspective",
    ],
  },
};

const createId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function createConversation(personaId) {
  return {
    id: createId(),
    title: "Nouvelle conversation",
    sessionId: null,
    createdAt: Date.now(),
    messages: [
      {
        id: createId(),
        role: "assistant",
        content: PERSONAS[personaId].greeting,
        createdAt: Date.now(),
      },
    ],
  };
}

function formatTime(timestamp) {
  return new Date(timestamp || Date.now()).toLocaleTimeString(
    "fr-FR",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}

function getAvatarId(selectedModel) {
  const id = String(selectedModel?.id || "neo").toLowerCase();

  return ["neo", "alex", "max", "luna", "nova", "maya"].includes(id)
    ? id
    : "neo";
}

export default function PersonaChat({
  personaId = "future",
  initialConversationSessionId = null,
  onBack,
  profileId = null,
  selectedModel = null,
  user = null,
}) {
  const activePersonaId = PERSONAS[personaId]
    ? personaId
    : "future";

  const persona = PERSONAS[activePersonaId];

  const existingStyle = PERSONA_STYLES[activePersonaId];

  const avatarId = getAvatarId(selectedModel);

  const avatarName = selectedModel?.name || avatarId.toUpperCase();

  const avatarImage =
    `/avatars/portraits/${avatarId}/${avatarId}_${activePersonaId}.png`;

  const baseAvatarImage =
    selectedModel?.image ||
    `/avatars/portraits/${avatarId}.png`;

  // Les conversations sont séparées par compte et par persona.
  const storageKey = `personamirror_chats_${
    user?.id ?? "local"
  }_${activePersonaId}`;

  const [conversations, setConversations] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(storageKey) || "null"
      );

      if (Array.isArray(saved) && saved.length > 0) {
        return saved;
      }
    } catch (error) {
      console.error("Lecture des conversations :", error);
    }

    return [createConversation(activePersonaId)];
  });

  const [activeConversationId, setActiveConversationId] =
    useState(() => conversations[0]?.id);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [emotionConsent, setEmotionConsent] = useState(false);

  useEffect(() => {
    setEmotionConsent(false);
  }, [user?.id]);
  const [streamText, setStreamText] = useState("");
  const controllerRef = useRef(null);
  useEffect(() => () => controllerRef.current?.abort(), []);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showContext, setShowContext] = useState(true);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const messagesEndRef = useRef(null);
  const sendingRef = useRef(false);
  const inputRef = useRef(null);

  const activeConversation =
    conversations.find(
      (conversation) =>
        conversation.id === activeConversationId
    ) || conversations[0];

  const messages = activeConversation?.messages || [];

  // ==========================================
  // SAUVEGARDE LOCALE
  // ==========================================

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(conversations)
      );
    } catch (error) {
      console.error("Sauvegarde locale impossible :", error);
    }
  }, [conversations, storageKey]);

  // ==========================================
  // SYNCHRONISATION DEPUIS SQLITE
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadServerConversations = async () => {
      const token = sessionStorage.getItem("personamirror_token");
      if (!token || !user?.id) return;

      try {
        const response = await fetch(`${API_URL}/api/conversations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error(`Chargement des conversations : ${response.status}`);
        }

        const result = await response.json();
        const serverConversations = (result.conversations || []).filter(
          (item) => item.persona === activePersonaId
        );

        const details = await Promise.all(
          serverConversations.map(async (item) => {
            const detailResponse = await fetch(
              `${API_URL}/api/conversations/${encodeURIComponent(item.id)}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            if (!detailResponse.ok) return null;
            const detail = await detailResponse.json();
            const serverMessages = (detail.messages || []).map((message) => ({
              id: `server-${message.id}`,
              role: message.role,
              content: message.content,
              createdAt: message.created_at
                ? new Date(message.created_at).getTime()
                : Date.now(),
            }));
            const firstUserMessage = serverMessages.find(
              (message) => message.role === "user"
            );
            return {
              id: item.id,
              sessionId: item.id,
              title: firstUserMessage?.content.slice(0, 45) || "Nouvelle conversation",
              createdAt: item.created_at
                ? new Date(item.created_at).getTime()
                : Date.now(),
              messages: [
                {
                  id: `greeting-${item.id}`,
                  role: "assistant",
                  content: PERSONAS[activePersonaId].greeting,
                  createdAt: item.created_at
                    ? new Date(item.created_at).getTime()
                    : Date.now(),
                },
                ...serverMessages,
              ],
            };
          })
        );

        if (cancelled || sendingRef.current) return;
        setConversations((previous) => {
          const merged = [...previous];
          for (const serverConversation of details.filter(Boolean)) {
            const existingIndex = merged.findIndex(
              (item) =>
                item.sessionId === serverConversation.sessionId ||
                item.id === serverConversation.id
            );
            if (existingIndex >= 0) {
              merged[existingIndex] = {
                ...serverConversation,
                id: merged[existingIndex].id,
              };
            } else {
              merged.push(serverConversation);
            }
          }
          return merged.sort((a, b) => b.createdAt - a.createdAt);
        });
      } catch (error) {
        // Le cache local reste disponible si le serveur est inaccessible.
        console.error("Synchronisation des conversations :", error);
      }
    };

    loadServerConversations();
    return () => { cancelled = true; };
  }, [activePersonaId, user?.id]);

  // Ouvrir directement une conversation choisie depuis le menu principal.
  // Attendre la synchronisation SQLite si elle n'est pas encore dans la liste.
  useEffect(() => {
    if (!initialConversationSessionId) return;
    const target = conversations.find(
      (item) => item.sessionId === initialConversationSessionId ||
                item.id === initialConversationSessionId
    );
    if (target) setActiveConversationId(target.id);
  }, [initialConversationSessionId, conversations]);

  // ==========================================
  // DÉFILEMENT AUTOMATIQUE
  // ==========================================

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: loading ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, loading, streamText]);

  // ==========================================
  // NOUVELLE CONVERSATION
  // ==========================================

  const handleNewConversation = () => {
    if (sendingRef.current) return;

    const conversation = createConversation(activePersonaId);

    setConversations((previous) => [
      conversation,
      ...previous,
    ]);

    setActiveConversationId(conversation.id);
    setInput("");
    setError("");
    setShowMobileSidebar(false);

    inputRef.current?.focus();
  };

  // ==========================================
  // CHANGER DE CONVERSATION
  // ==========================================

  const handleSelectConversation = (conversationId) => {
    if (sendingRef.current) return;

    setActiveConversationId(conversationId);
    setError("");
    setShowMobileSidebar(false);
  };

  // ==========================================
  // SUPPRIMER UNE CONVERSATION
  // ==========================================

  const handleDeleteConversation = async (conversationId) => {
    if (sendingRef.current) return;

    const conversationToDelete = conversations.find(
      (conversation) => conversation.id === conversationId
    );

    if (conversationToDelete?.sessionId) {
      const token = sessionStorage.getItem("personamirror_token");
      if (!token) {
        setError("Session expirée. Reconnecte-toi.");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/history/${encodeURIComponent(conversationToDelete.sessionId)}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.detail || "Suppression impossible.");
        }
      } catch (error) {
        setError(error.message || "Impossible de supprimer la conversation.");
        return;
      }
    }

    const remaining = conversations.filter(
      (conversation) => conversation.id !== conversationId
    );

    if (remaining.length === 0) {
      const newConversation = createConversation(activePersonaId);

      setConversations([newConversation]);
      setActiveConversationId(newConversation.id);
      return;
    }

    setConversations(remaining);

    if (activeConversationId === conversationId) {
      setActiveConversationId(remaining[0].id);
    }
  };

  // ==========================================
  // METTRE À JOUR UNE CONVERSATION
  // ==========================================

  const updateConversation = (conversationId, updater) => {
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.id === conversationId
          ? updater(conversation)
          : conversation
      )
    );
  };

  // ==========================================
  // ENVOYER UN MESSAGE
  // ==========================================

  const sendMessage = async (text) => {
    const content = text.trim();

    if (!content || sendingRef.current || !activeConversation) {
      return;
    }

    const conversationId = activeConversation.id;
    const sessionId = activeConversation.sessionId;

    const controller = new AbortController();
    controllerRef.current = controller;
    let partial = "";
    let completed = false;
    let reader;
    sendingRef.current = true;
    setStreamText("");
    setLoading(true);
    setError("");
    setInput("");

    const userMessage = {
      id: createId(),
      role: "user",
      content,
      createdAt: Date.now(),
    };

    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      title:
        conversation.title === "Nouvelle conversation"
          ? content.slice(0, 45)
          : conversation.title,
      messages: [...conversation.messages, userMessage],
    }));

    try {
      const token = sessionStorage.getItem("personamirror_token");
      if (!token) {
        throw new Error("Session expirée. Reconnecte-toi.");
      }

      const response = await fetch(`${API_URL}/api/chat/stream`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: content,
          persona: activePersonaId,
          session_id: sessionId,
          profile_id: profileId || null,
          save_emotion: emotionConsent,
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data.detail === "string" ? data.detail : `Erreur API ${response.status}`);
      }
      if (!response.body || !response.headers.get("content-type")?.includes("text/event-stream")) {
        throw new Error("Le serveur ne renvoie pas un flux SSE.");
      }
      reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const consume = (frame) => {
        const payload = frame.split(/\r?\n/)
          .filter(line => line.startsWith("data:"))
          .map(line => line.slice(5).trimStart()).join("\n");
        if (!payload) return;
        const event = JSON.parse(payload);
        if (event.type === "delta") {
          partial += event.content || "";
          setStreamText(partial);
        } else if (event.type === "error") {
          throw new Error(event.message || "La génération a échoué.");
        } else if (event.type === "done" && !completed) {
          completed = true;
          const assistantMessage = {
            id: createId(), role: "assistant",
            content: event.response ?? partial,
            createdAt: Date.now(),
          };
          updateConversation(conversationId, conversation => ({
            ...conversation,
            sessionId: event.session_id || conversation.sessionId,
            messages: [...conversation.messages, assistantMessage],
          }));
          setStreamText("");
        }
      };
      while (!completed) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() || "";
        for (const frame of frames) { consume(frame); if (completed) break; }
        if (done) {
          if (buffer.trim() && !completed) consume(buffer);
          break;
        }
      }
      if (!completed) throw new Error("Flux interrompu avant la confirmation de sauvegarde.");
    } catch (err) {
      if (!completed) {
        // Une réponse interrompue n'est pas présentée comme sauvegardée.
        updateConversation(conversationId, conversation => ({
          ...conversation,
          messages: conversation.messages.filter(message => message.id !== userMessage.id),
        }));
        setInput(content);
        setError(controller.signal.aborted
          ? "Génération arrêtée. Sauvegarde non confirmée."
          : err instanceof TypeError
            ? "Impossible de contacter FastAPI. Vérifie le backend."
            : err.message);
      }
    } finally {
      if (reader) { try { await reader.cancel(); } catch {} reader.releaseLock(); }
      controllerRef.current = null;
      sendingRef.current = false;
      setStreamText("");
      setLoading(false);
    }
  };

  const stopGeneration = () => controllerRef.current?.abort();

  const handleSend = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  };

  const filteredConversations = conversations.filter(
    (conversation) =>
      conversation.title
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <main
      className={`pm-chat-page pm-theme-${activePersonaId}`}
      style={{
        "--pm-accent": persona.color,
      }}
    >
      <div className="pm-chat-layout">

        {/* =====================================
            BARRE LATÉRALE
        ===================================== */}

        <aside
          className={`pm-chat-sidebar ${
            showMobileSidebar ? "pm-sidebar-open" : ""
          }`}
        >
          <div className="pm-sidebar-brand">
            <span className="pm-brand-logo">✦</span>

            <div>
              <strong>PersonaMirror</strong>
              <span>AI</span>
            </div>
          </div>

          <button
            className="pm-new-chat"
            onClick={handleNewConversation}
            type="button"
          >
            <span>＋</span>
            Nouvelle conversation
          </button>

          <div className="pm-sidebar-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="pm-sidebar-section-title">
            MES CONVERSATIONS
          </div>

          <div className="pm-conversation-list">
            {filteredConversations.length === 0 && (
              <p className="pm-empty-search">
                Aucune conversation trouvée.
              </p>
            )}

            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`pm-conversation-item ${
                  activeConversation?.id === conversation.id
                    ? "active"
                    : ""
                }`}
              >
                <button
                  type="button"
                  className="pm-conversation-select"
                  onClick={() =>
                    handleSelectConversation(conversation.id)
                  }
                >
                  <span className="pm-conversation-icon">
                    {persona.icon}
                  </span>

                  <span className="pm-conversation-text">
                    <strong>{conversation.title}</strong>
                    <small>
                      {new Date(
                        conversation.createdAt
                      ).toLocaleDateString("fr-FR")}
                    </small>
                  </span>
                </button>

                <button
                  type="button"
                  className="pm-delete-chat"
                  title="Supprimer la conversation"
                  onClick={() =>
                    handleDeleteConversation(conversation.id)
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="pm-sidebar-bottom">
            <button
              type="button"
              className="pm-back-personas"
              onClick={onBack}
            >
              ← Retour aux personas
            </button>

            <div className="pm-sidebar-profile">
              <img
                src={baseAvatarImage}
                alt={avatarName}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />

              <div>
                <strong>{avatarName}</strong>
                <span>Mon espace personnel</span>
              </div>
            </div>
          </div>
        </aside>

        {/* =====================================
            CONVERSATION PRINCIPALE
        ===================================== */}

        <section className="pm-chat-main">

          {/* EN-TÊTE */}

          <header className="pm-chat-topbar">
            <button
              type="button"
              className="pm-mobile-menu"
              onClick={() =>
                setShowMobileSidebar((previous) => !previous)
              }
            >
              ☰
            </button>

            <div className="pm-agent-identity">
              <div className="pm-agent-avatar">
                <img
                  src={avatarImage}
                  alt={persona.name}
                  onError={(event) => {
                    const image = event.currentTarget;

                    if (!image.dataset.fallback) {
                      image.dataset.fallback = "true";
                      image.src = baseAvatarImage;
                    }
                  }}
                />

                <span className="pm-online-indicator" />
              </div>

              <div>
                <h1>{persona.name}</h1>
                <p>
                  {existingStyle?.description ||
                    persona.subtitle}
                </p>
              </div>
            </div>

            <div className="pm-topbar-actions">
              <span className="pm-agent-badge">
                {persona.icon} Agent IA
              </span>

              <button
                type="button"
                className="pm-change-persona"
                onClick={onBack}
              >
                ✧ Changer de persona
              </button>

              <button
                type="button"
                className="pm-context-toggle"
                onClick={() =>
                  setShowContext((previous) => !previous)
                }
                title="Afficher ou masquer le contexte"
              >
                ☷
              </button>
            </div>
          </header>

          {/* MESSAGES */}

          <div className="pm-chat-messages">
            <div className="pm-chat-inner">

              <div className="pm-chat-date">
                ✦ UN ESPACE POUR ÉCHANGER ✦
              </div>

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`pm-message-row ${
                    message.role === "user"
                      ? "pm-message-user"
                      : "pm-message-assistant"
                  }`}
                >
                  {message.role === "assistant" && (
                    <img
                      className="pm-message-avatar"
                      src={avatarImage}
                      alt=""
                      onError={(event) => {
                        const image = event.currentTarget;

                        if (!image.dataset.fallback) {
                          image.dataset.fallback = "true";
                          image.src = baseAvatarImage;
                        }
                      }}
                    />
                  )}

                  <div className="pm-message-content">
                    <div className="pm-message-bubble">
                      {message.content}
                    </div>

                    <span className="pm-message-time">
                      {formatTime(message.createdAt)}
                    </span>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="pm-message-row pm-message-assistant">
                  <img
                    className="pm-message-avatar"
                    src={avatarImage}
                    alt=""
                    onError={(event) => {
                      const image = event.currentTarget;

                      if (!image.dataset.fallback) {
                        image.dataset.fallback = "true";
                        image.src = baseAvatarImage;
                      }
                    }}
                  />

                  {streamText ? (
                    <div className="pm-message-content">
                      <div className="pm-message-bubble">{streamText}<span className="pm-stream-cursor" aria-hidden="true">▍</span></div>
                    </div>
                  ) : (
                    <div className="pm-typing"><span /><span /><span /></div>
                  )}
                </div>
              )}

              {messages.length <= 1 && !loading && (
                <div className="pm-suggestions">
                  <p>Pour commencer, tu peux me demander...</p>

                  <div className="pm-suggestions-grid">
                    {persona.suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => sendMessage(suggestion)}
                      >
                        ✧ {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* SAISIE */}

          <div className="pm-chat-compose-area">
            {error && (
              <div className="pm-chat-error" role="alert">
                {error}
              </div>
            )}

            <form
              className="pm-chat-composer"
              onSubmit={handleSend}
            >
              <span className="pm-compose-decoration">
                ✧
              </span>

              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) =>
                  setInput(event.target.value)
                }
                onKeyDown={handleKeyDown}
                placeholder="Tape ton message..."
                disabled={loading}
                aria-label="Ton message"
              />

              <button
                type={loading ? "button" : "submit"}
                className="pm-send-button"
                disabled={!loading && !input.trim()}
                onClick={loading ? stopGeneration : undefined}
                title={loading ? "Arrêter la génération" : "Envoyer"}
                aria-label={loading ? "Arrêter la génération" : "Envoyer"}
              >
                {loading ? "■" : "➤"}
              </button>
            </form>

            <div className="pm-emotion-consent">
              <label>
                <input
                  type="checkbox"
                  checked={emotionConsent}
                  disabled={loading}
                  onChange={(event) => setEmotionConsent(event.target.checked)}
                  aria-describedby="pm-emotion-consent-help"
                />
                Enregistrer mes émotions dans mon univers
              </label>
              <small id="pm-emotion-consent-help">
                {emotionConsent
                  ? "Les émotions détectées pourront être enregistrées dans ton historique émotionnel."
                  : "L'analyse émotionnelle reste active, mais ses résultats ne sont pas ajoutés à ton historique émotionnel."}
              </small>
            </div>

            <p className="pm-chat-disclaimer">
              PersonaMirror AI peut commettre des erreurs.
              Garde ton esprit critique.
            </p>
          </div>
        </section>

        {/* =====================================
            PANNEAU CONTEXTE
        ===================================== */}

        {showContext && (
          <aside className="pm-context-panel">
            <div className="pm-context-heading">
              <h2>Contexte actuel</h2>

              <span className="pm-context-dot">✦</span>
            </div>

            <div className="pm-context-card">
              <div className="pm-context-item">
                <span className="pm-context-symbol">✦</span>

                <div>
                  <h3>Ton agent</h3>
                  <p>{persona.name}</p>
                </div>
              </div>

              <div className="pm-context-item">
                <span className="pm-context-symbol">◈</span>

                <div>
                  <h3>Style de conversation</h3>
                  <p>{persona.subtitle}</p>
                </div>
              </div>

              <div className="pm-context-item">
                <span className="pm-context-symbol">◎</span>

                <div>
                  <h3>Ton avatar</h3>
                  <p>{avatarName}</p>
                </div>
              </div>

              <div className="pm-context-item">
                <span className="pm-context-symbol">✧</span>

                <div>
                  <h3>Conversation actuelle</h3>
                  <p>
                    {activeConversation?.title ||
                      "Nouvelle conversation"}
                  </p>
                </div>
              </div>
            </div>

            <div className="pm-context-note">
              <span>✦</span>

              <p>
                Chaque facette de toi apporte une manière
                différente de réfléchir et d'échanger.
              </p>
            </div>

            <div className="pm-context-footer">
              PERSONAMIRROR AI
              <br />
              UN MIROIR, QUATRE PERSPECTIVES
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}