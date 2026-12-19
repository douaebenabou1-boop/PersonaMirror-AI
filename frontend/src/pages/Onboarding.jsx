
import { useState } from "react";
import "./Onboarding.css";

const API_URL = import.meta.env.VITE_API_URL || "";

const steps = [
  {
    number: "01",
    title: "Faisons connaissance.",
    description:
      "Chaque univers commence par une rencontre. Dis-nous comment tu souhaites être appelé.",
  },
  {
    number: "02",
    title: "Où en es-tu aujourd'hui ?",
    description:
      "Quelques repères pour adapter les échanges à ta situation actuelle.",
  },
  {
    number: "03",
    title: "Imagine la suite.",
    description:
      "Choisis ce que tu souhaites explorer et la manière dont tes personas échangeront avec toi.",
  },
];

const initialForm = {
  name: "",
  age_range: "",
  situation: "",
  goal: "",
  conversation_style: "",
};

function Onboarding({ onBack, onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
    setError("");
  };

  const validateStep = (currentStep) => {
    if (currentStep === 0) {
      if (form.name.trim().length < 2) {
        return "Indique un prénom ou pseudonyme d'au moins 2 caractères.";
      }
    }

    if (currentStep === 1) {
      if (!form.age_range) {
        return "Sélectionne ta tranche d'âge.";
      }

      if (!form.situation) {
        return "Sélectionne ta situation actuelle.";
      }
    }

    if (currentStep === 2) {
      if (form.goal.trim().length < 10) {
        return "Décris ton objectif en au moins 10 caractères.";
      }

      if (!form.conversation_style) {
        return "Sélectionne ton style de conversation.";
      }
    }

    return "";
  };

  const previousStep = () => {
    if (loading) return;

    setError("");

    if (step === 0) {
      onBack();
    } else {
      setStep((current) => current - 1);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const currentError = validateStep(step);

    if (currentError) {
      setError(currentError);
      return;
    }

    if (step < 2) {
      setStep((current) => current + 1);
      return;
    }

    // Vérification de toutes les étapes avant enregistrement.
    for (let index = 0; index < steps.length; index++) {
      const validationError = validateStep(index);

      if (validationError) {
        setStep(index);
        setError(validationError);
        return;
      }
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          age_range: form.age_range,
          situation: form.situation,
          goal: form.goal.trim(),
          conversation_style: form.conversation_style,
        }),
      });

      if (!response.ok) {
        let message = "Impossible de créer ton profil.";

        try {
          const data = await response.json();

          if (typeof data.detail === "string") {
            message = data.detail;
          }
        } catch {
          // Message par défaut.
        }

        throw new Error(message);
      }

      const data = await response.json();

      if (!data.profile_id) {
        throw new Error(
          "Le serveur n'a pas retourné d'identifiant de profil."
        );
      }

      onComplete(data.profile_id);
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Impossible de contacter FastAPI sur le port 8000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="onboarding-page">
      <div className="onboarding-stars" aria-hidden="true" />
      <div className="onboarding-glow onboarding-glow-one" />
      <div className="onboarding-glow onboarding-glow-two" />

      <div className="onboarding-container">
        <header className="onboarding-header">
          <div className="onboarding-brand">
            <span className="onboarding-brand-icon">✦</span>
            <span>
              PersonaMirror <em>AI</em>
            </span>
          </div>

          <button
            type="button"
            className="onboarding-back"
            onClick={previousStep}
            disabled={loading}
          >
            ← {step === 0 ? "Retour" : "Étape précédente"}
          </button>
        </header>

        <div className="onboarding-layout">
          <section className="onboarding-card">
            <div className="onboarding-topline">
              <span className="onboarding-eyebrow">
                ✦ PERSONNALISE TON UNIVERS
              </span>

              <span className="onboarding-step-count">
                {step + 1} / 3
              </span>
            </div>

            <div
              className="onboarding-progress"
              role="progressbar"
              aria-valuenow={step + 1}
              aria-valuemin={1}
              aria-valuemax={3}
              aria-label="Progression de la personnalisation"
            >
              <span
                style={{
                  width: `${((step + 1) / 3) * 100}%`,
                }}
              />
            </div>

            <div className="onboarding-step-heading">
              <span>ÉTAPE {steps[step].number}</span>
              <h1>{steps[step].title}</h1>
              <p>{steps[step].description}</p>
            </div>

            <p className="onboarding-required-note">
              ✦ Complète tous les champs pour continuer.
              Ton profil sera créé uniquement après
              validation des trois étapes.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              {step === 0 && (
                <div className="onboarding-fields">
                  <label htmlFor="onboarding-name">
                    Comment souhaites-tu être appelé(e) ? *
                  </label>

                  <input
                    id="onboarding-name"
                    type="text"
                    placeholder="Ton prénom ou pseudonyme"
                    minLength={2}
                    maxLength={80}
                    autoComplete="nickname"
                    value={form.name}
                    onChange={(event) =>
                      update("name", event.target.value)
                    }
                  />

                  <p className="onboarding-field-hint">
                    Minimum 2 caractères.
                  </p>

                  <div className="onboarding-preview">
                    <span className="onboarding-preview-icon">
                      ✦
                    </span>

                    <div>
                      <small>TON UNIVERS</small>
                      <strong>
                        Bienvenue,{" "}
                        {form.name.trim() || "explorateur"} !
                      </strong>
                      <p>Ton aventure commence ici.</p>
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="onboarding-fields">
                  <label htmlFor="onboarding-age">
                    Ta tranche d'âge *
                  </label>

                  <select
                    id="onboarding-age"
                    value={form.age_range}
                    onChange={(event) =>
                      update("age_range", event.target.value)
                    }
                  >
                    <option value="">
                      Sélectionne ta tranche d'âge
                    </option>
                    <option value="18-25">18–25 ans</option>
                    <option value="26-35">26–35 ans</option>
                    <option value="36+">
                      36 ans et plus
                    </option>
                  </select>

                  <label htmlFor="onboarding-situation">
                    Ta situation actuelle *
                  </label>

                  <select
                    id="onboarding-situation"
                    value={form.situation}
                    onChange={(event) =>
                      update("situation", event.target.value)
                    }
                  >
                    <option value="">
                      Sélectionne ta situation
                    </option>
                    <option value="etudiant">
                      Étudiant(e)
                    </option>
                    <option value="professionnel">
                      En activité professionnelle
                    </option>
                    <option value="autre">
                      Autre / Je préfère ne pas préciser
                    </option>
                  </select>

                  <div className="onboarding-info">
                    ♡ Ces informations permettent d'adapter
                    les réponses de tes personas à ton contexte.
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="onboarding-fields">
                  <label htmlFor="onboarding-goal">
                    Quel est ton objectif principal ? *
                  </label>

                  <textarea
                    id="onboarding-goal"
                    rows={3}
                    minLength={10}
                    maxLength={500}
                    placeholder="Ex. Explorer mes projets, mieux comprendre mes choix, développer ma confiance..."
                    value={form.goal}
                    onChange={(event) =>
                      update("goal", event.target.value)
                    }
                  />

                  <p className="onboarding-field-hint">
                    Minimum 10 caractères.
                  </p>

                  <label htmlFor="onboarding-style">
                    Comment préfères-tu discuter ? *
                  </label>

                  <select
                    id="onboarding-style"
                    value={form.conversation_style}
                    onChange={(event) =>
                      update(
                        "conversation_style",
                        event.target.value
                      )
                    }
                  >
                    <option value="">
                      Choisis ton style de conversation
                    </option>
                    <option value="bienveillant">
                      Avec bienveillance
                    </option>
                    <option value="direct">
                      De manière directe et pragmatique
                    </option>
                    <option value="exploratoire">
                      De manière créative et exploratoire
                    </option>
                  </select>
                </div>
              )}

              {error && (
                <p className="onboarding-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="onboarding-submit"
                disabled={loading}
              >
                {loading
                  ? "Création du profil..."
                  : step === 2
                    ? "Créer mon profil →"
                    : "Continuer mon aventure →"}
              </button>
            </form>

            <p className="onboarding-privacy">
              ◇ Pour cette version de développement,
              utilise uniquement des informations fictives.
            </p>
          </section>

          <section className="onboarding-visual">
            <div className="onboarding-visual-badge">
              ✦ YOUR JOURNEY STARTS HERE
            </div>

            <div className="onboarding-universe">
              <div className="onboarding-orbit orbit-a" />
              <div className="onboarding-orbit orbit-b" />
              <div className="onboarding-orbit orbit-c" />

              <div className="onboarding-particle particle-a" />
              <div className="onboarding-particle particle-b" />
              <div className="onboarding-particle particle-c" />

              <div className="onboarding-avatar-halo" />

              <img
                src="/personas/onboarding-universe.png"
                alt="Deux avatars dans un univers holographique"
                className="onboarding-avatar"
              />
            </div>

            <div className="onboarding-visual-text">
              <h2>
                Une expérience
                <br />
                <span>qui te ressemble.</span>
              </h2>

              <p>
                Chaque réponse commence par une meilleure
                compréhension de toi.
              </p>
            </div>

            <div className="onboarding-step-dots">
              {steps.map((item, index) => (
                <span
                  key={item.number}
                  className={index === step ? "active" : ""}
                />
              ))}
            </div>
          </section>
        </div>

        <footer className="onboarding-bottom">
          <span>✦ PersonaMirror AI</span>
          <span>
            © 2026 · Different minds, same you.
          </span>
        </footer>
      </div>
    </main>
  );
}

export default Onboarding;
