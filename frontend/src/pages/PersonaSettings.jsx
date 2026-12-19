import { useEffect, useState } from "react";
import "./PersonaSettings.css";

const DEFAULTS = { reducedMotion: false, largeText: false, showWelcome: true };
const getKey = (id) => `personamirror_settings_${id ?? "local"}`;

export default function PersonaSettings({ user, onOpenAvatar, onOpenConversations }) {
  const storageKey = getKey(user?.id);
  const [settings, setSettings] = useState(() => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(storageKey) || "{}") }; }
    catch { return { ...DEFAULTS }; }
  });
  const [message, setMessage] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [account, setAccount] = useState({ name: user?.name || user?.full_name || "", email: user?.email || "" });
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [accountBusy, setAccountBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [accountFeedback, setAccountFeedback] = useState("");
  const [passwordFeedback, setPasswordFeedback] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    setAccount({ name: user?.name || user?.full_name || "", email: user?.email || "" });
  }, [user?.id, user?.email, user?.name, user?.full_name]);

  const sendAccountRequest = async (path, body) => {
    const token = sessionStorage.getItem("personamirror_token");
    if (!token) throw new Error("Session expirée : reconnecte-toi.");
    const response = await fetch(`${import.meta.env.VITE_API_URL || ""}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 404 || response.status === 405) {
        throw new Error("Cette fonction attend encore sa route FastAPI. Aucune modification n'a été enregistrée.");
      }
      throw new Error(typeof result.detail === "string" ? result.detail : `Erreur HTTP ${response.status}`);
    }
    return result;
  };

  const saveAccount = async (event) => {
    event.preventDefault();
    setAccountFeedback("");
    if (!account.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email.trim())) {
      setAccountFeedback("Entre une adresse e-mail valide."); return;
    }
    setAccountBusy(true);
    try {
      const result = await sendAccountRequest("/api/auth/account", { name: account.name.trim(), email: account.email.trim() });
      const old = JSON.parse(sessionStorage.getItem("personamirror_user") || "{}");
      sessionStorage.setItem("personamirror_user", JSON.stringify({ ...old, ...result }));
      setAccountFeedback("Compte enregistré. Actualise la page pour afficher les nouvelles informations partout.");
    } catch (error) { setAccountFeedback(error.message); }
    finally { setAccountBusy(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordFeedback("");
    if (!password.current) { setPasswordFeedback("Entre ton mot de passe actuel."); return; }
    if (password.next.length < 12) { setPasswordFeedback("Le nouveau mot de passe doit contenir au moins 12 caractères."); return; }
    if (password.next !== password.confirm) { setPasswordFeedback("Les deux nouveaux mots de passe sont différents."); return; }
    if (password.next === password.current) { setPasswordFeedback("Choisis un mot de passe différent de l'ancien."); return; }
    setPasswordBusy(true);
    try {
      await sendAccountRequest("/api/auth/password", { current_password: password.current, new_password: password.next });
      setPassword({ current: "", next: "", confirm: "" });
      setPasswordFeedback("Mot de passe modifié avec succès.");
    } catch (error) { setPasswordFeedback(error.message); }
    finally { setPasswordBusy(false); }
  };

  useEffect(() => {
    try { setSettings({ ...DEFAULTS, ...JSON.parse(localStorage.getItem(storageKey) || "{}") }); }
    catch { setSettings({ ...DEFAULTS }); }
  }, [storageKey]);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(settings));
    document.body.classList.toggle("pm-reduced-motion", settings.reducedMotion);
    document.body.classList.toggle("pm-large-text", settings.largeText);
    return () => {
      document.body.classList.remove("pm-reduced-motion");
      document.body.classList.remove("pm-large-text");
    };
  }, [settings, storageKey]);

  const change = (name, value) => {
    setSettings((old) => ({ ...old, [name]: value }));
    setMessage("Préférences enregistrées dans ce navigateur.");
  };

  const exportData = () => {
    const data = { exportedAt: new Date().toISOString(), accountId: user?.id ?? null, conversations: {}, universe: null, settings };
    for (const persona of ["future", "rational", "emotional", "creative"]) {
      const key = `personamirror_chats_${user?.id ?? "local"}_${persona}`;
      try { data.conversations[persona] = JSON.parse(localStorage.getItem(key) || "[]"); }
      catch { data.conversations[persona] = []; }
    }
    try { data.universe = JSON.parse(localStorage.getItem(`personamirror_universe_${user?.id ?? "local"}`) || "null"); }
    catch {}
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `personamirror-sauvegarde-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMessage("Sauvegarde locale exportée. Conserve le fichier dans un endroit privé.");
  };

  const reset = () => {
    setSettings({ ...DEFAULTS });
    setConfirmReset(false);
    setMessage("Préférences réinitialisées. Tes conversations et ton profil sont conservés.");
  };

  return (
    <section className="pm-settings" aria-label="Paramètres PersonaMirror">
      <div className="pm-settings-hero">
        <div className="pm-settings-icon">⚙</div>
        <div><span className="pm-settings-eyebrow">PERSONAMIRROR · MON ESPACE</span>
          <h1>Mes paramètres ✦</h1>
          <p>Un univers qui s'adapte à toi, à ton rythme.</p>
        </div>
      </div>

      <div className="pm-settings-grid">
        <section className="pm-settings-card">
          <h2>✧ Confort & accessibilité</h2>
          <p>Personnalise la façon dont ton univers s'affiche.</p>
          <label className="pm-settings-toggle">
            <span><strong>Réduire les animations</strong><small>Limite les transitions et mouvements décoratifs.</small></span>
            <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => change("reducedMotion", e.target.checked)}/>
          </label>
          <label className="pm-settings-toggle">
            <span><strong>Texte plus grand</strong><small>Augmente légèrement la taille des textes de l'application.</small></span>
            <input type="checkbox" checked={settings.largeText} onChange={(e) => change("largeText", e.target.checked)}/>
          </label>
        </section>

        <section className="pm-settings-card">
          <h2>♡ Mon espace</h2>
          <p>Retrouve les parties importantes de PersonaMirror.</p>
          <button type="button" className="pm-settings-link" onClick={onOpenAvatar}><span>◎ Changer mon avatar</span><span>›</span></button>
          <button type="button" className="pm-settings-link" onClick={onOpenConversations}><span>◇ Mes conversations</span><span>›</span></button>
          <div className="pm-settings-account"><small>Compte connecté</small><strong>{user?.email || "Non renseigné"}</strong></div>
        </section>

        <section className="pm-settings-card pm-settings-security">
          <h2>♙ Mon compte</h2>
          <p>Modifie les informations associées à ton compte.</p>
          <form className="pm-settings-account-form" onSubmit={saveAccount}>
            <label>Nom affiché<input value={account.name} maxLength={80} autoComplete="name" onChange={(e) => setAccount((old) => ({ ...old, name: e.target.value }))} placeholder="Ton nom" /></label>
            <label>Adresse e-mail<input type="email" required value={account.email} autoComplete="email" onChange={(e) => setAccount((old) => ({ ...old, email: e.target.value }))} /></label>
            <button type="submit" className="pm-settings-primary" disabled={accountBusy}>{accountBusy ? "Enregistrement..." : "Enregistrer mon compte"}</button>
            {accountFeedback && <p className="pm-settings-feedback" role="status">{accountFeedback}</p>}
          </form>
        </section>

        <section className="pm-settings-card pm-settings-security">
          <h2>♢ Sécurité du compte</h2>
          <p>Change ton mot de passe sans compromettre tes données.</p>
          <form className="pm-settings-account-form" onSubmit={savePassword}>
            <label>Mot de passe actuel<input required type={showPasswords ? "text" : "password"} autoComplete="current-password" value={password.current} onChange={(e) => setPassword((old) => ({ ...old, current: e.target.value }))} /></label>
            <label>Nouveau mot de passe<input required minLength={12} type={showPasswords ? "text" : "password"} autoComplete="new-password" value={password.next} onChange={(e) => setPassword((old) => ({ ...old, next: e.target.value }))} /></label>
            <label>Confirmer le nouveau mot de passe<input required minLength={12} type={showPasswords ? "text" : "password"} autoComplete="new-password" value={password.confirm} onChange={(e) => setPassword((old) => ({ ...old, confirm: e.target.value }))} /></label>
            <label className="pm-settings-show-password"><input type="checkbox" checked={showPasswords} onChange={(e) => setShowPasswords(e.target.checked)} /> Afficher les mots de passe</label>
            <button type="submit" className="pm-settings-primary" disabled={passwordBusy}>{passwordBusy ? "Modification..." : "Changer mon mot de passe"}</button>
            {passwordFeedback && <p className="pm-settings-feedback" role="status">{passwordFeedback}</p>}
          </form>
        </section>

        <section className="pm-settings-card">
          <h2>☾ Mes données</h2>
          <p>Garde une copie de tes données enregistrées dans ce navigateur.</p>
          <button type="button" className="pm-settings-primary" onClick={exportData}>↓ Exporter mes données locales</button>
          <p className="pm-settings-hint">Le fichier contient les conversations locales, le carnet, les capsules et les préférences. Il peut contenir des informations personnelles. Les données présentes uniquement sur le serveur SQLite ne sont pas incluses.</p>
        </section>

        <section className="pm-settings-card">
          <h2>↺ Réinitialisation</h2>
          <p>Revenir aux réglages d'affichage par défaut sans supprimer tes souvenirs.</p>
          {!confirmReset ? (
            <button type="button" className="pm-settings-secondary" onClick={() => setConfirmReset(true)}>Réinitialiser mes préférences</button>
          ) : (
            <div className="pm-settings-confirm">
              <p>Confirmer la réinitialisation des préférences ?</p>
              <button type="button" onClick={reset}>Oui, réinitialiser</button>
              <button type="button" onClick={() => setConfirmReset(false)}>Annuler</button>
            </div>
          )}
        </section>
      </div>
      {message && <p role="status" className="pm-settings-status">{message}</p>}
      <p className="pm-settings-footer">✦ Les préférences sont enregistrées localement par compte. La synchronisation entre appareils nécessitera une API FastAPI dédiée.</p>
    </section>
  );
}
