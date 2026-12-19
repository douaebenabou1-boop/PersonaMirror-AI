import { useEffect, useMemo, useState } from "react";

const API = `${import.meta.env.VITE_API_URL || ""}/api/emotions`;
const COLORS = { Joie: "#facc75", Tristesse: "#78b8ff", Colère: "#ff879b", Peur: "#b69aff", Gratitude: "#74dbb4", Amour: "#ff91c9", Neutralité: "#aab7d7" };
const PERSONAS = { future: "Future Self", rational: "Rational Self", emotional: "Emotional Self", creative: "Creative Self" };
function timestamp(value) {
  return new Date(/(?:Z|[+-]\d\d:\d\d)$/i.test(value) ? value : `${value}Z`);
}
async function request(path, options = {}) {
  const token = sessionStorage.getItem("personamirror_token");
  if (!token) throw new Error("Reconnecte-toi pour consulter tes émotions.");
  const response = await fetch(`${API}${path}`, { ...options, headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) throw new Error(response.status === 401 ? "Session expirée. Reconnecte-toi." : `Erreur API (${response.status}).`);
  return response.json();
}
export default function EmotionInsights() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [period, setPeriod] = useState("7");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    Promise.all([request("/stats", {signal: controller.signal}), request("/history?limit=500", {signal: controller.signal})])
      .then(([s,h]) => { if (!controller.signal.aborted) {setStats(s); setRecords(h.history || []);} })
      .catch(e => { if (!controller.signal.aborted) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  const filtered = useMemo(() => {
    const cutoff = new Date(); cutoff.setHours(0,0,0,0); cutoff.setDate(cutoff.getDate() - Number(period) + 1);
    return records.filter(r => timestamp(r.created_at) >= cutoff);
  }, [records, period]);
  const distribution = useMemo(() => {
    const counts = new Map(); filtered.forEach(r => counts.set(r.emotion, (counts.get(r.emotion)||0)+1));
    return [...counts].sort((a,b)=>b[1]-a[1]);
  }, [filtered]);
  const days = useMemo(() => {
    const key = d => d.toLocaleDateString("fr-FR");
    const counts = new Map(); filtered.forEach(r => {const k=key(timestamp(r.created_at)); counts.set(k,(counts.get(k)||0)+1);});
    return Array.from({length:Number(period)}, (_,i)=>{const d=new Date();d.setDate(d.getDate()-Number(period)+1+i);return {label:key(d),count:counts.get(key(d))||0};});
  }, [filtered,period]);
  async function clear() {
    if (!window.confirm("Supprimer définitivement tout ton historique émotionnel, toutes périodes confondues ? Tes conversations seront conservées.")) return;
    setDeleting(true);setError("");
    try {await request("/history", {method:"DELETE"});setRecords([]);setStats(null);setRevision(v=>v+1);} catch(e){setError(e.message);} finally{setDeleting(false);}
  }
  return <section id="pm-emotion-insights" className="pm-universe-panel pm-emotion-insights">
    <div className="pm-emotion-heading"><div><h2>♡ Mes émotions</h2><p>Explore les émotions détectées dans tes messages enregistrés avec ton accord.</p></div><button className="pm-universe-outline" disabled={loading||deleting} onClick={()=>setRevision(v=>v+1)}>Actualiser</button></div>
    <div className="pm-emotion-period">{["7","30"].map(p=><button key={p} type="button" aria-pressed={period===p} onClick={()=>setPeriod(p)}>{p} jours</button>)}</div>
    {loading ? <p role="status">Chargement de ton historique…</p> : error ? <p role="alert">{error}</p> : <>
      {stats?.total_messages > records.length && <p>Analyse limitée aux 500 enregistrements les plus récents.</p>}
      {!filtered.length ? <p className="pm-universe-empty">Aucune émotion enregistrée sur cette période. Active l’option d’enregistrement dans une conversation pour commencer.</p> : <>
        <div className="pm-emotion-summary"><div><small>Messages enregistrés sur la période</small><strong>{filtered.length}</strong></div><div><small>Émotion la plus fréquente</small><strong>{distribution[0][0]}</strong></div></div>
        <h3>Répartition émotionnelle</h3>
        {distribution.map(([name,count])=><div className="pm-emotion-distribution" key={name}><div><span>{name}</span><span>{count} · {Math.round(count/filtered.length*100)} %</span></div><div className="pm-emotion-track"><span style={{width:`${count/filtered.length*100}%`,background:COLORS[name]||"#b69aff"}}/></div></div>)}
        <h3>Activité quotidienne</h3><p>Nombre de messages avec une émotion enregistrée, par jour.</p>
        <div className="pm-emotion-days">{days.map(d=><div key={d.label} title={`${d.label} : ${d.count}`}><span style={{height:`${d.count/Math.max(1,...days.map(x=>x.count))*100}%`}}/><small>{period==="7"?d.label.slice(0,5):""}</small></div>)}</div>
        <h3>Historique récent</h3><div className="pm-universe-notes">{filtered.slice(0,30).map(r=><article key={r.id} className="pm-universe-note"><strong style={{color:COLORS[r.emotion]||"#d6c4ff"}}>{r.emotion}</strong><div><small>{PERSONAS[r.persona]||r.persona}</small><small>{timestamp(r.created_at).toLocaleString("fr-FR")}</small></div></article>)}</div>
      </>}
      <button type="button" className="pm-emotion-delete" disabled={deleting||!records.length} onClick={clear}>{deleting?"Suppression…":"Effacer tout mon historique émotionnel"}</button>
    </>}
    <p className="pm-universe-small">Ces résultats sont des estimations du modèle sur les messages enregistrés, pas une mesure de ton état psychologique ni un diagnostic.</p>
  </section>;
}
