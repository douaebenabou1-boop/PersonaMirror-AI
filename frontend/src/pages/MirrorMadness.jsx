import { useEffect, useState } from "react";
import "./MirrorMadness.css";

const FACETS = {
  future: { name: "Future", emoji: "🔮", color: "#6caaff", description: "Tu aimes imaginer demain, explorer les possibilités et te projeter vers tes objectifs." },
  rational: { name: "Rational", emoji: "🧠", color: "#b78aff", description: "Tu apprécies comprendre, organiser et prendre du recul avant de décider." },
  emotional: { name: "Emotional", emoji: "💗", color: "#ff91c8", description: "Tu accordes de l'importance aux émotions, aux relations et à ce qui a du sens pour toi." },
  creative: { name: "Creative", emoji: "🎨", color: "#7be3d0", description: "Tu aimes inventer, sortir des sentiers battus et essayer des idées inattendues." },
};
const IDS = Object.keys(FACETS);
const QUESTIONS = [
  { title: "Le million surprise 💸", question: "Tu gagnes un million d'euros ! Ta première idée ?", answers: [
    ["🔮 Investir dans un projet pour mon avenir", "future"], ["🧠 Construire un plan financier solide", "rational"], ["💗 Faire plaisir aux personnes que j'aime", "emotional"], ["🎨 Lancer une idée complètement folle", "creative"]] },
  { title: "La porte mystérieuse 🚪", question: "Quatre portes apparaissent devant toi. Tu ouvres celle qui…", answers: [
    ["🎨 Cache un monde totalement inconnu", "creative"], ["💗 Mène à un souvenir précieux", "emotional"], ["🔮 Montre ma vie dans dix ans", "future"], ["🧠 Contient une énigme à résoudre", "rational"]] },
  { title: "Plan du samedi ☀️", question: "Tu as une journée libre. Tu choisis…", answers: [
    ["💗 Passer du temps avec mes proches", "emotional"], ["🧠 Organiser et terminer mes projets", "rational"], ["🎨 Créer quelque chose d'original", "creative"], ["🔮 Préparer ma prochaine grande aventure", "future"]] },
  { title: "Le robot assistant 🤖", question: "Un robot peut t'aider dans UNE seule mission. Laquelle ?", answers: [
    ["🧠 Comparer toutes mes options", "rational"], ["🎨 Inventer avec moi des idées géniales", "creative"], ["🔮 Construire un plan pour mes rêves", "future"], ["💗 M'aider à écrire des messages touchants", "emotional"]] },
  { title: "Destination inconnue ✈️", question: "Tu pars demain sans connaître la destination. Ta réaction ?", answers: [
    ["🔮 Je pense à toutes les possibilités", "future"], ["💗 J'espère partager le voyage avec quelqu'un", "emotional"], ["🧠 Je vérifie les détails pratiques", "rational"], ["🎨 Je suis déjà prête pour l'imprévu", "creative"]] },
  { title: "Le super-pouvoir ⚡", question: "Tu peux choisir un super-pouvoir. Lequel ?", answers: [
    ["💗 Comprendre les émotions des autres", "emotional"], ["🎨 Donner vie à mes inventions", "creative"], ["🧠 Résoudre instantanément des problèmes", "rational"], ["🔮 Voir plusieurs futurs possibles", "future"]] },
  { title: "Une décision difficile 🎲", question: "Face à un choix important, ton premier réflexe ?", answers: [
    ["🧠 Comparer les avantages et les risques", "rational"], ["🔮 Imaginer les conséquences à long terme", "future"], ["🎨 Chercher une option que personne n'a vue", "creative"], ["💗 Écouter ce que je ressens", "emotional"]] },
  { title: "Le café du futur ☕", question: "Tu ouvres un café original. Sa spécialité ?", answers: [
    ["🎨 Des boissons aux couleurs impossibles", "creative"], ["🔮 Un espace pour rêver de demain", "future"], ["💗 Des rencontres et de belles discussions", "emotional"], ["🧠 Des jeux de stratégie et des énigmes", "rational"]] },
  { title: "Le cadeau parfait 🎁", question: "Tu dois offrir un cadeau surprise. Tu préfères…", answers: [
    ["💗 Quelque chose de très personnel", "emotional"], ["🎨 Un objet unique fabriqué par moi", "creative"], ["🔮 Un cadeau utile pour ses futurs projets", "future"], ["🧠 Un objet choisi après comparaison", "rational"]] },
  { title: "L'île secrète 🏝️", question: "Sur une île mystérieuse, tu découvres un coffre. Tu…", answers: [
    ["🧠 Étudies les indices avant de l'ouvrir", "rational"], ["💗 Cherches quelqu'un avec qui partager la découverte", "emotional"], ["🔮 Te demandes ce que ce coffre changera", "future"], ["🎨 Imagines cent histoires sur son contenu", "creative"]] },
  { title: "Ton film 🎬", question: "Un film raconte ta vie. Quel genre choisis-tu ?", answers: [
    ["🔮 Science-fiction et exploration du futur", "future"], ["🎨 Fantaisie totalement déjantée", "creative"], ["💗 Aventure humaine pleine d'émotions", "emotional"], ["🧠 Thriller avec une intrigue intelligente", "rational"]] },
  { title: "Message à toi-même 💌", question: "Tu peux laisser un message à ton toi de demain. Tu écris…", answers: [
    ["🎨 Ose une idée que tu n'as jamais essayée !", "creative"], ["🧠 Prends le temps de bien réfléchir.", "rational"], ["💗 Prends soin de toi et des autres.", "emotional"], ["🔮 Continue d'avancer vers tes rêves !", "future"]] },
];
const INITIAL = { future: 0, rational: 0, emotional: 0, creative: 0 };

export default function MirrorMadness({ user, onSelectPersona }) {
  const key = `personamirror_mirrorquest_${user?.id ?? "guest"}`;
  const [phase, setPhase] = useState("welcome");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || "null");
      setLastResult(stored && Array.isArray(stored.answers) && stored.answers.length === QUESTIONS.length ? stored : null);
    } catch { setLastResult(null); }
  }, [key]);

  const counts = answers.reduce((result, id) => ({ ...result, [id]: result[id] + 1 }), { ...INITIAL });
  const ranking = [...IDS].sort((a, b) => counts[b] - counts[a] || IDS.indexOf(a) - IDS.indexOf(b));
  const top = ranking[0];
  const leaders = ranking.filter(id => counts[id] === counts[top]);
  const start = () => { setAnswers([]); setIndex(0); setPhase("playing"); };
  const choose = id => { setAnswers(prev => [...prev.slice(0, index), id]); };
  const next = () => {
    if (!answers[index]) return;
    if (index + 1 === QUESTIONS.length) {
      const result = { answers: answers.slice(0, QUESTIONS.length), completedAt: new Date().toISOString() };
      try { localStorage.setItem(key, JSON.stringify(result)); } catch { /* navigateur sans stockage */ }
      setLastResult(result);
      setPhase("result");
    } else setIndex(i => i + 1);
  };
  const showLast = () => {
    if (!lastResult) return;
    setAnswers(lastResult.answers);
    setIndex(QUESTIONS.length - 1);
    setPhase("result");
  };
  const dominant = FACETS[top];
  return (
    <section className="mq-root">
      {phase === "welcome" && (
        <div className="mq-welcome mq-panel">
          <div className="mq-spark mq-spark-one" aria-hidden="true">✦</div><div className="mq-spark mq-spark-two" aria-hidden="true">✧</div><div className="mq-spark mq-spark-three" aria-hidden="true">✦</div><div className="mq-glow">🪞</div>
          <span className="mq-eyebrow">✨ TON AVENTURE COMMENCE ICI ✨</span>
          <h2>Mirror <span>Quest</span></h2>
          <p className="mq-intro">12 choix surprenants. 4 facettes de toi. <strong>Une révélation finale !</strong></p>
          <div className="mq-facets">{IDS.map(id => <div key={id} className="mq-facet"><span>{FACETS[id].emoji}</span><strong>{FACETS[id].name}</strong></div>)}</div>
          <div className="mq-how"><div><span>🎲</span><strong>12 mini-aventures</strong></div><div><span>👆</span><strong>Choisis ton instinct</strong></div><div><span>🏆</span><strong>Révèle ton profil</strong></div></div>
          <p className="mq-note">Il n'y a pas de mauvaise réponse. Ce jeu explore tes préférences, ce n'est pas un test psychologique.</p>
          <button className="mq-primary" type="button" onClick={start}>🎮 LANCER MON AVENTURE</button>
          {lastResult && <button className="mq-quiet" type="button" onClick={showLast}>Voir mon dernier résultat</button>}
        </div>
      )}
      {phase === "playing" && (
        <div className="mq-panel mq-play">
          <div className="mq-playtop"><span className="mq-eyebrow">🪞 MIRROR QUEST</span><span>Question {index + 1} / {QUESTIONS.length}</span></div>
          <div className="mq-track"><div style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }} /></div>
          <span className="mq-chapter">🎯 DÉFI {index + 1} · {QUESTIONS[index].title}</span>
          <h2>{QUESTIONS[index].question}</h2>
          <p className="mq-prompt">Choisis la réponse qui te ressemble le plus 👇</p><div className="mq-options">{QUESTIONS[index].answers.map(([label, id]) => <button key={id} type="button" className={`mq-option ${answers[index] === id ? "selected" : ""}`} onClick={() => choose(id)}><span>{label}</span><span>{answers[index] === id ? "✓" : "○"}</span></button>)}</div>
          <div className="mq-actions"><button className="mq-secondary" type="button" onClick={() => index === 0 ? setPhase("welcome") : setIndex(i => i - 1)}>{index === 0 ? "← Accueil" : "← Précédent"}</button><button className="mq-primary" type="button" disabled={!answers[index]} onClick={next}>{index === QUESTIONS.length - 1 ? "✨ Voir mon résultat" : "Suivant →"}</button></div>
        </div>
      )}
      {phase === "result" && (
        <div className="mq-panel mq-results">
          <div className="mq-glow">🏆</div>
          <span className="mq-eyebrow">TON MIROIR PERSONNEL</span>
          <h2>{leaders.length === 1 ? "Ta facette dominante" : "Tes facettes à égalité"}</h2>
          <div className="mq-winner">{leaders.map(id => <span key={id}>{FACETS[id].emoji} {FACETS[id].name}</span>)}</div>
          <p className="mq-intro">{leaders.length === 1 ? dominant.description : "Plusieurs facettes ressortent autant de tes choix : tu n'as pas à te limiter à une seule !"}</p>
          <div className="mq-bars">{ranking.map(id => <div className="mq-barrow" key={id}><div className="mq-barlabel"><span>{FACETS[id].emoji} {FACETS[id].name}</span><strong>{Math.round(counts[id] / QUESTIONS.length * 100)} %</strong></div><div className="mq-bar"><div style={{ width: `${counts[id] / QUESTIONS.length * 100}%`, background: FACETS[id].color }} /></div></div>)}</div>
          <p className="mq-note">Résultat ludique calculé à partir de tes 12 choix. Il ne mesure pas scientifiquement ta personnalité.</p>
          <div className="mq-resultactions"><button className="mq-primary" type="button" onClick={() => onSelectPersona?.(top)}>💬 Discuter avec {dominant.name}</button><button className="mq-secondary" type="button" onClick={start}>🔄 Rejouer</button></div>
        </div>
      )}
    </section>
  );
}
