import { useEffect, useMemo, useState } from "react";
import "./ProfileUniverse.css";
import EmotionInsights from "./EmotionInsights";

const FACETS = [
  { icon: "✦", name: "Mon futur", subtitle: "Mes ambitions", color: "#6db8ff" },
  { icon: "◇", name: "Ma raison", subtitle: "Mes réflexions", color: "#b28cff" },
  { icon: "♡", name: "Mes émotions", subtitle: "Mon monde sensible", color: "#ff91c9" },
  { icon: "✧", name: "Ma créativité", subtitle: "Mes inspirations", color: "#8c9dff" },
];

const emptyProfile = { nickname: "", about: "", mood: "Curieuse", notes: [], capsules: [] };
const newId = () => crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;

export default function ProfileUniverse({ user, avatarImage, avatarName, onOpenConversations, onOpenAvatar }) {
  const key = `personamirror_universe_${user?.id ?? "local"}`;
  const [data, setData] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      return saved && typeof saved === "object" ? { ...emptyProfile, ...saved } : { ...emptyProfile };
    } catch { return { ...emptyProfile }; }
  });
  const [noteText, setNoteText] = useState("");
  const [capsuleText, setCapsuleText] = useState("");
  const [capsuleDate, setCapsuleDate] = useState("");
  const [editing, setEditing] = useState(false);
  const [showEmotions, setShowEmotions] = useState(false);

  useEffect(() => {
    if (showEmotions) {
      document.getElementById("emotion-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [showEmotions]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      setData(saved && typeof saved === "object" ? { ...emptyProfile, ...saved } : { ...emptyProfile });
    } catch { setData({ ...emptyProfile }); }
  }, [key]);

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch (error) { console.error("Sauvegarde du profil impossible :", error); }
  }, [data, key]);

  const conversationCount = useMemo(() => {
    const ids = ["future", "rational", "emotional", "creative"];
    const unique = new Set();
    for (const id of ids) {
      try {
        const items = JSON.parse(localStorage.getItem(`personamirror_chats_${user?.id ?? "local"}_${id}`) || "[]");
        if (Array.isArray(items)) {
          for (const chat of items) {
            if (chat.messages?.some((m) => m.role === "user")) unique.add(chat.sessionId || chat.id);
          }
        }
      } catch {}
    }
    return unique.size;
  }, [user?.id, data]);

  const update = (field, value) => setData((old) => ({ ...old, [field]: value }));
  const addNote = (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setData((old) => ({ ...old, notes: [{ id: newId(), text: noteText.trim(), date: Date.now() }, ...(old.notes || [])] }));
    setNoteText("");
  };
  const addCapsule = (e) => {
    e.preventDefault();
    if (!capsuleText.trim() || !capsuleDate) return;
    const unlock = new Date(`${capsuleDate}T00:00:00`).getTime();
    if (!Number.isFinite(unlock) || unlock <= Date.now()) return;
    setData((old) => ({ ...old, capsules: [{ id: newId(), text: capsuleText.trim(), unlock, date: Date.now() }, ...(old.capsules || [])] }));
    setCapsuleText("");
    setCapsuleDate("");
  };
  const remove = (field, id) => setData((old) => ({ ...old, [field]: (old[field] || []).filter((x) => x.id !== id) }));
  const formatDate = (timestamp) => new Date(timestamp).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  const nickname = data.nickname?.trim() || user?.first_name || user?.email?.split("@")[0] || "Toi";

  return (
    <section className="pm-universe" aria-label="Mon univers intérieur">
      <div className="pm-universe-hero">
        <div className="pm-universe-orbit orbit-one" /><div className="pm-universe-orbit orbit-two" />
        <div className="pm-universe-hero-main">
          <img src={avatarImage} alt={`Avatar ${avatarName}`} className="pm-universe-avatar" />
          <div className="pm-universe-intro">
            <span className="pm-universe-eyebrow">✧ PERSONAMIRROR · MON ESPACE</span>
            <h1>Mon univers intérieur <span>✦</span></h1>
            <p>Bienvenue, {nickname}. Chaque facette raconte une partie de toi.</p>
            <div className="pm-universe-pills"><span>✦ {data.mood}</span><span>◎ Avatar {avatarName}</span></div>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <button type="button" className="pm-universe-outline"
              aria-expanded={showEmotions} aria-controls="pm-emotion-insights"
              onClick={() => {
                if (showEmotions) document.getElementById("emotion-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                else setShowEmotions(true);
              }}>
              ♡ Mes émotions
            </button>
            <button type="button" className="pm-universe-outline" onClick={() => setEditing((v) => !v)}>
              {editing ? "Fermer" : "✎ Personnaliser"}
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <div className="pm-universe-panel pm-universe-edit">
          <h2>✧ Personnalise ton univers</h2>
          <div className="pm-universe-fields">
            <label>Ton surnom<input maxLength={40} value={data.nickname || ""} onChange={(e) => update("nickname", e.target.value)} placeholder="Comment veux-tu qu'on t'appelle ?" /></label>
            <label>Ton énergie du moment
              <select value={data.mood || "Curieuse"} onChange={(e) => update("mood", e.target.value)}>
                {["Curieuse", "Rêveuse", "Créative", "Déterminée", "Sereine", "Inspirée"].map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
          </div>
          <label>Quelques mots sur toi<textarea maxLength={280} rows={3} value={data.about || ""} onChange={(e) => update("about", e.target.value)} placeholder="Ce qui t'inspire, ce que tu rêves de devenir..." /></label>
          <p className="pm-universe-small">Modifications sauvegardées automatiquement dans ce navigateur.</p>
        </div>
      )}

      <div className="pm-universe-stats">
        <button type="button" onClick={onOpenConversations} className="pm-universe-stat"><span>◈</span><strong>{conversationCount}</strong><small>Conversations locales</small></button>
        <div className="pm-universe-stat"><span>✦</span><strong>4</strong><small>Facettes IA</small></div>
        <div className="pm-universe-stat"><span>♡</span><strong>{(data.notes || []).length}</strong><small>Pensées sauvegardées</small></div>
        <div className="pm-universe-stat"><span>☾</span><strong>{(data.capsules || []).length}</strong><small>Capsules temporelles</small></div>
      </div>

      <div className="pm-universe-grid">
        <div className="pm-universe-panel">
          <div className="pm-universe-section-title"><h2>✦ Les quatre facettes de moi</h2><p>Quatre perspectives, un seul univers.</p></div>
          <div className="pm-universe-facets">
            {FACETS.map((facet) => facet.name === "Mes émotions" ? (
              <button key={facet.name} type="button" className="pm-universe-facet pm-emotion-toggle" style={{ "--facet-color": facet.color }} aria-expanded={showEmotions} aria-controls="pm-emotion-insights" onClick={() => setShowEmotions(v => !v)}>
                <span>{facet.icon}</span><strong>{facet.name}</strong><small>{showEmotions ? "Fermer mes statistiques" : "Explorer mes émotions →"}</small>
              </button>
            ) : (
              <div key={facet.name} className="pm-universe-facet" style={{ "--facet-color": facet.color }}>
                <span>{facet.icon}</span><strong>{facet.name}</strong><small>{facet.subtitle}</small>
              </div>
            ))}
          </div>
          {data.about && <p className="pm-universe-about">« {data.about} »</p>}
        </div>
        <div className="pm-universe-panel pm-universe-stars">
          <h2>✧ Ma constellation</h2>
          <p>Les chemins qui relient toutes tes facettes.</p>
          <svg viewBox="0 0 360 190" role="img" aria-label="Constellation décorative représentant quatre facettes reliées">
            <defs><radialGradient id="pmGlow"><stop stopColor="#ab8aff" stopOpacity=".5"/><stop offset="1" stopColor="#ab8aff" stopOpacity="0"/></radialGradient></defs>
            <path d="M35 116 L96 40 L180 93 L265 34 L327 128 L180 93 L109 160 L35 116" stroke="#8e86db" strokeWidth="1.2" fill="none" opacity=".8"/>
            {[[35,116],[96,40],[180,93],[265,34],[327,128],[109,160]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="22" fill="url(#pmGlow)"/><circle cx={x} cy={y} r="4" fill="#e8d7ff"/></g>)}
            <text x="180" y="77" fill="#f4e9ff" fontSize="12" textAnchor="middle">TOI ✦</text>
          </svg>
          <button type="button" className="pm-universe-text-button" onClick={onOpenAvatar}>◎ Découvrir mon avatar</button>
        </div>
      </div>

      {showEmotions && (
        <div id="emotion-section">
          <EmotionInsights key={user?.id} />
        </div>
      )}

      <div className="pm-universe-grid">
        <div className="pm-universe-panel">
          <div className="pm-universe-section-title"><h2>♡ Mon carnet d'étincelles</h2><p>Les idées et pensées que tu veux garder près de toi.</p></div>
          <form onSubmit={addNote} className="pm-universe-form">
            <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} maxLength={1000} rows={3} placeholder="Aujourd'hui, j'ai réalisé que..." />
            <button type="submit" disabled={!noteText.trim()}>+ Garder cette pensée</button>
          </form>
          <div className="pm-universe-notes">
            {(data.notes || []).length === 0 && <p className="pm-universe-empty">Ton carnet attend sa première étincelle ✧</p>}
            {(data.notes || []).map((note) => <article key={note.id} className="pm-universe-note"><p>{note.text}</p><div><small>{formatDate(note.date)}</small><button type="button" onClick={() => remove("notes", note.id)} aria-label="Supprimer cette pensée">×</button></div></article>)}
          </div>
        </div>
        <div className="pm-universe-panel">
          <div className="pm-universe-section-title"><h2>☾ Une lettre à mon futur moi</h2><p>Écris aujourd'hui. Redécouvre tes mots à la date choisie.</p></div>
          <form onSubmit={addCapsule} className="pm-universe-form">
            <textarea value={capsuleText} onChange={(e) => setCapsuleText(e.target.value)} maxLength={2000} rows={3} placeholder="Cher moi du futur..." />
            <label>Date d'ouverture<input type="date" value={capsuleDate} min={new Date(Date.now()+86400000).toLocaleDateString("en-CA")} onChange={(e) => setCapsuleDate(e.target.value)} /></label>
            <button type="submit" disabled={!capsuleText.trim() || !capsuleDate}>✦ Sceller ma capsule</button>
          </form>
          <div className="pm-universe-notes">
            {(data.capsules || []).length === 0 && <p className="pm-universe-empty">Aucune capsule pour l'instant. Ton futur t'attend !</p>}
            {(data.capsules || []).map((capsule) => {
              const unlocked = Date.now() >= capsule.unlock;
              return <article key={capsule.id} className="pm-universe-note">
                <strong>{unlocked ? "✉ Capsule ouverte" : "🔒 Capsule scellée"}</strong>
                <p>{unlocked ? capsule.text : `À découvrir le ${formatDate(capsule.unlock)}`}</p>
                <div><small>Écrite le {formatDate(capsule.date)}</small><button type="button" onClick={() => remove("capsules", capsule.id)} aria-label="Supprimer cette capsule">×</button></div>
              </article>;
            })}
          </div>
        </div>
      </div>
      <div className="pm-universe-account">
        <span>◎ <strong>Mon compte</strong></span>
        <span>{user?.email || "E-mail non renseigné"}</span>
        <span>Avatar : {avatarName}</span>
      </div>
      <p className="pm-universe-privacy">✧ Ton carnet, ton surnom et tes capsules sont enregistrés uniquement dans le stockage de ce navigateur. Ils ne sont pas encore synchronisés avec SQLite ni chiffrés : évite d'y écrire des informations sensibles. La date d'ouverture d'une capsule est un verrou d'interface, pas une protection de sécurité.</p>
    </section>
  );
}
