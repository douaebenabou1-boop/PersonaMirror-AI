import { useState } from "react";
import "./Auth.css";

const API_URL = import.meta.env.VITE_API_URL || "";

function Auth({ onAuthenticated, onBack }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  // ==========================================
  // CHANGER ENTRE CONNEXION ET INSCRIPTION
  // ==========================================

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  };

  // ==========================================
  // CONNEXION / INSCRIPTION
  // ==========================================

  const submitForm = async (event) => {
    event.preventDefault();
    setError("");

    if (isRegister && password !== confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    if (isRegister && password.length < 12) {
      setError(
        "Le mot de passe doit contenir au moins 12 caractères."
      );
      return;
    }

    setLoading(true);

    try {
      // ======================================
      // INSCRIPTION
      // ======================================

      if (isRegister) {
        const registerResponse = await fetch(
          `${API_URL}/api/auth/register`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email: email.trim(),
              password,
            }),
          }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
          throw new Error(
            typeof registerData.detail === "string"
              ? registerData.detail
              : "Impossible de créer ce compte."
          );
        }
      }

      // ======================================
      // CONNEXION
      // ======================================

      const loginResponse = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const loginData = await loginResponse.json();

      if (!loginResponse.ok) {
        throw new Error(
          typeof loginData.detail === "string"
            ? loginData.detail
            : "Connexion impossible."
        );
      }

      if (!loginData.access_token) {
        throw new Error("Token de connexion manquant.");
      }

      // ======================================
      // SAUVEGARDER LA SESSION
      // ======================================

      sessionStorage.setItem(
        "personamirror_token",
        loginData.access_token
      );

      sessionStorage.setItem(
        "personamirror_user",
        JSON.stringify(loginData.user)
      );

      // ======================================
      // INFORMER APP.JSX
      // ======================================

      // true  = nouvelle inscription
      // false = connexion à un compte existant

      onAuthenticated(loginData.user, isRegister);

    } catch (err) {
      console.error("Erreur d'authentification :", err);

      setError(
        err instanceof TypeError
          ? "Impossible de contacter le serveur. Vérifie que FastAPI fonctionne."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-stars" aria-hidden="true" />
      <div className="auth-background auth-glow-one" />
      <div className="auth-background auth-glow-two" />

      <div className="auth-container">

        {/* =====================================
            EN-TÊTE
        ===================================== */}

        <header className="auth-header">
          <div className="auth-brand">
            <span className="auth-brand-icon">✦</span>

            <span>
              PersonaMirror <em>AI</em>
            </span>
          </div>

          <button
            type="button"
            className="auth-back"
            onClick={onBack}
          >
            ← Retour à l'accueil
          </button>
        </header>

        <div className="auth-layout">

          {/* =====================================
              FORMULAIRE
          ===================================== */}

          <section className="auth-card">
            <span className="auth-eyebrow">
              ✦ TON UNIVERS PERSONNEL
            </span>

            <h1>
              {isRegister
                ? "Ton aventure commence ici."
                : "Heureux de te retrouver."}
            </h1>

            <p className="auth-description">
              {isRegister
                ? "Crée ton compte et commence à explorer les différentes versions de toi-même."
                : "Connecte-toi pour retrouver ton univers et poursuivre ton exploration."}
            </p>

            {/* ONGLETS */}

            <div className="auth-tabs">
              <button
                type="button"
                className={mode === "login" ? "active" : ""}
                onClick={() => changeMode("login")}
                aria-pressed={!isRegister}
              >
                Se connecter
              </button>

              <button
                type="button"
                className={isRegister ? "active" : ""}
                onClick={() => changeMode("register")}
                aria-pressed={isRegister}
              >
                Créer un compte
              </button>
            </div>

            {/* FORMULAIRE */}

            <form onSubmit={submitForm}>

              {/* EMAIL */}

              <label htmlFor="auth-email">
                Adresse e-mail
              </label>

              <div className="auth-input-wrap">
                <span aria-hidden="true">✉</span>

                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="tonadresse@email.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  required
                />
              </div>

              {/* MOT DE PASSE */}

              <label htmlFor="auth-password">
                Mot de passe
              </label>

              <div className="auth-input-wrap">
                <span aria-hidden="true">♢</span>

                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    isRegister
                      ? "new-password"
                      : "current-password"
                  }
                  placeholder="Entre ton mot de passe"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  minLength={isRegister ? 12 : undefined}
                  required
                />

                <button
                  type="button"
                  className="auth-eye"
                  onClick={() =>
                    setShowPassword((value) => !value)
                  }
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showPassword ? "Masquer" : "Voir"}
                </button>
              </div>

              {/* CONFIRMATION DU MOT DE PASSE */}

              {isRegister && (
                <>
                  <label htmlFor="auth-confirm">
                    Confirmer le mot de passe
                  </label>

                  <div className="auth-input-wrap">
                    <span aria-hidden="true">♢</span>

                    <input
                      id="auth-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Confirme ton mot de passe"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      required
                    />
                  </div>

                  <p className="auth-hint">
                    Au moins 12 caractères pour protéger
                    ton compte.
                  </p>
                </>
              )}

              {/* ERREUR */}

              {error && (
                <p className="auth-error" role="alert">
                  {error}
                </p>
              )}

              {/* BOUTON */}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? "Un instant..."
                  : isRegister
                    ? "Créer mon univers →"
                    : "Entrer dans mon univers →"}
              </button>
            </form>

            <p className="auth-footer">
              ✦ Un espace pour explorer toutes
              tes possibilités.
            </p>
          </section>

          {/* =====================================
              PARTIE VISUELLE
          ===================================== */}

          <section
            className="auth-visual"
            aria-label="Univers PersonaMirror AI"
          >
            <div className="auth-visual-badge">
              ✦ DIFFERENT MINDS. SAME YOU.
            </div>

            <div className="auth-universe">
              <div className="auth-orbit auth-orbit-one" />
              <div className="auth-orbit auth-orbit-two" />
              <div className="auth-orbit auth-orbit-three" />

              <div className="auth-orbit-particle particle-pink" />
              <div className="auth-orbit-particle particle-blue" />

              <div className="auth-persona-tag auth-tag-future">
                <span>✧</span> Vision
              </div>

              <div className="auth-persona-tag auth-tag-rational">
                <span>◇</span> Logique
              </div>

              <div className="auth-persona-tag auth-tag-emotional">
                <span>♡</span> Écoute
              </div>

              <div className="auth-persona-tag auth-tag-creative">
                <span>✺</span> Créativité
              </div>

              <div className="auth-duo-halo" />

              <img
                src="/personas/toi-duo.png"
                alt="Deux avatars de l'univers PersonaMirror AI"
                className="auth-duo-image"
              />
            </div>

            <div className="auth-visual-text">
              <h2>
                Découvre toutes les
                <br />
                <span>versions de toi.</span>
              </h2>

              <p>
                Quatre perspectives.
                Une infinité de possibilités.
              </p>
            </div>
          </section>
        </div>

        {/* =====================================
            PIED DE PAGE
        ===================================== */}

        <footer className="auth-bottom">
          <span>✦ PersonaMirror AI</span>
          <span>© 2026 · Different minds, same you.</span>
        </footer>

      </div>
    </main>
  );
}

export default Auth;


