# ✨ PersonaMirror AI

### Different minds. Same you.

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-111111?logo=ollama&logoColor=white)
![Hugging Face](https://img.shields.io/badge/Hugging%20Face-FFD21E)
![n8n](https://img.shields.io/badge/n8n-EA4B71?logo=n8n&logoColor=white)

Plateforme conversationnelle intelligente à quatre personas intégrant
l'intelligence artificielle générative, l'analyse émotionnelle multilingue,
la personnalisation des interactions et l'automatisation de bilans
émotionnels hebdomadaires.

| Information | Description |
|---|---|
| Établissement | EMSI Rabat |
| Filière | Intelligence Artificielle et Data Science |
| Niveau | 5ème année |
| Réalisé par | Douae BENABOU |
| Encadrante | Dr. Hasnââ CHAABI |
| Année universitaire | 2026-2027 |

---

## 1. Contexte et problématique

Les assistants conversationnels généralistes proposent souvent une
perspective unique, sans adaptation approfondie aux différents besoins
de réflexion de l'utilisateur.

PersonaMirror AI propose une approche fondée sur quatre identités
conversationnelles complémentaires.

La solution répond également au besoin d'automatiser la consultation,
l'analyse et la synthèse des observations émotionnelles, une tâche
répétitive qui nécessite autrement une intervention manuelle.

## 2. Concept du projet

L'utilisateur peut échanger avec quatre personas intelligents :

| Persona | Rôle |
|---|---|
| 🔮 Moi du futur | Projection, ambitions et objectifs |
| 🧠 Moi rationnel | Analyse logique et prise de recul |
| 💗 Moi émotionnel | Écoute et compréhension des ressentis |
| 🎨 Moi créatif | Imagination et exploration de nouvelles idées |

Les quatre personas utilisent un même modèle génératif, personnalisé
par des instructions système distinctes.

## 3. Fonctionnalités principales

- Inscription et authentification.
- Personnalisation du profil utilisateur.
- Sélection et personnalisation des avatars.
- Conversations avec quatre personas IA.
- Historique des conversations.
- Génération progressive des réponses en streaming.
- Analyse émotionnelle multilingue.
- Enregistrement des émotions avec consentement.
- Tableau de bord émotionnel sur 7 et 30 jours.
- Génération automatisée de bilans émotionnels avec n8n.
- Envoi du bilan par courrier électronique.

## 4. Architecture globale

```mermaid
flowchart TD
    U[Utilisateur] <--> F[Frontend React et Vite]
    F <--> A[Backend FastAPI]
    A <--> DB[(SQLite)]
    A <--> LLM[Ollama - Qwen2.5:3b]
    A --> NLP[Classificateur XLM-RoBERTa]
    N8N[Workflow n8n] <--> A
    N8N <--> LLM
    N8N --> G[Gmail API]
    G --> U
```

## 5. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Python | Développement backend et services IA |
| FastAPI | API REST et orchestration des services |
| React.js | Interface utilisateur |
| Vite | Développement et compilation du frontend |
| JavaScript / JSX | Logique des composants frontend |
| CSS | Design et mise en forme |
| Three.js | Avatars et visualisation 3D |
| SQLite | Persistance des données |
| SQLAlchemy | Gestion des modèles relationnels |
| Pydantic | Validation des données |
| JWT | Authentification |
| Qwen2.5:3b | Génération de texte |
| Ollama | Inférence locale du LLM |
| Hugging Face Transformers | Classification émotionnelle |
| PyTorch | Exécution du modèle NLP |
| n8n | Automatisation des bilans |
| Gmail API | Transmission des rapports |
| OAuth 2.0 | Autorisation Gmail |
| Cloudflare Tunnel | Déploiement temporaire de démonstration |
| Git et GitHub | Versionnement et partage du code |

## 6. Modèles d'intelligence artificielle

### 6.1. Qwen2.5:3b

Modèle de langage génératif préentraîné d'environ trois milliards
de paramètres, exécuté localement avec Ollama.

Utilisations :

- Génération des réponses conversationnelles.
- Adaptation du comportement aux quatre personas.
- Personnalisation des réponses.
- Rédaction des bilans émotionnels.

Le modèle est utilisé par Prompt Engineering, sans nouvel entraînement.

### 6.2. Classification émotionnelle

Modèle :

tabularisai/multilingual-emotion-classification

Ce classifieur repose sur XLM-RoBERTa et permet d'estimer onze catégories
émotionnelles à partir de textes multilingues.

Le modèle produit des scores de classification et une émotion dominante.
Ces résultats sont des estimations et non des diagnostics psychologiques.

## 7. Structure du projet

```text
PersonaMirror-AI/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── database/
│   │   ├── models/
│   │   ├── security/
│   │   ├── services/
│   │   └── main.py
│   ├── requirements.txt
│   ├── benchmark.py
│   ├── benchmark_api.py
│   └── test_emotion.py
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── workflows/
│   └── PersonaMirror AI - Weekly Emotional Report.json
├── .gitignore
└── README.md
```

---

# 8. Tutoriel reproductible

## 8.1. Prérequis

Installer les outils suivants :

- Git
- Python
- Node.js et npm
- Ollama
- n8n

Pour l'automatisation Gmail :

- Un compte Gmail.
- Un projet Google Cloud.
- Gmail API activée.
- Des identifiants OAuth 2.0 configurés.

## 8.2. Cloner le dépôt

```bash
git clone https://github.com/douaebenabou1-boop/PersonaMirror-AI.git
cd PersonaMirror-AI
```

## 8.3. Installer le backend

Sous Windows :

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

Configurer les variables d'environnement nécessaires,
notamment la clé JWT_SECRET_KEY, avec une valeur secrète propre
à l'installation.

Ne jamais publier le fichier .env dans GitHub.

## 8.4. Préparer Ollama

Installer et démarrer Ollama, puis télécharger le modèle :

```bash
ollama pull qwen2.5:3b
```

Vérifier les modèles disponibles :

```bash
ollama list
```

Adresse du serveur Ollama :

http://127.0.0.1:11434

## 8.5. Installer et compiler le frontend

Dans un nouveau terminal, depuis la racine du projet :

```bash
cd frontend
npm install
npm run build
```

## 8.6. Démarrer l'application

Depuis le dossier backend :

```bash
.venv\Scripts\activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Adresses utiles :

- Application : http://127.0.0.1:8001
- Swagger : http://127.0.0.1:8001/docs
- Vérification du serveur : http://127.0.0.1:8001/health

Le lancement unifié suppose que le frontend a été compilé
et que FastAPI sert correctement le dossier frontend/dist.

---

# 9. Automatisation intelligente avec n8n

## 9.1. Objectif

Automatiser la collecte, le traitement et la synthèse des observations
émotionnelles afin de produire un rapport hebdomadaire personnalisé.

## 9.2. Démarrer n8n

Après installation de n8n :

```bash
n8n start
```

Ouvrir :

http://localhost:5678

## 9.3. Importer le workflow

1. Ouvrir n8n.
2. Créer un nouveau workflow.
3. Sélectionner Import from File.
4. Importer le fichier JSON présent dans le dossier workflows.
5. Configurer les URL FastAPI et Ollama.
6. Configurer les identifiants d'un compte PersonaMirror de test.
7. Configurer le compte Gmail avec OAuth 2.0.
8. Enregistrer le workflow.

## 9.4. Données d'entrée (Inputs)

Le workflow exploite :

- La période d'analyse de sept jours.
- Le nombre de messages analysés.
- Les émotions détectées.
- Les fréquences émotionnelles.
- Les scores et statistiques disponibles.
- La variable booléenne has_data.

Exemple JSON illustratif :

```json
{
  "period_days": 7,
  "total_messages": 10,
  "emotions": {
    "Joie": 4,
    "Tristesse": 2,
    "Neutralite": 4
  },
  "has_data": true
}
```

Les noms exacts des champs doivent être vérifiés dans
le fichier JSON du workflow.

## 9.5. Étapes de traitement

```mermaid
flowchart TD
    A[Déclencheur] --> B[Vérification API]
    B --> C[Authentification JWT]
    C --> D[Récupération des statistiques]
    D --> E[Récupération de l'historique]
    E --> F[Filtrage des données]
    F --> G[Calcul des agrégats]
    G --> H{has_data}
    H -->|True| I[Construction du prompt]
    H -->|False| J[Arrêt de la génération]
    I --> K[Qwen2.5 via Ollama]
    K --> L[Formatage du rapport]
    L --> M[Gmail API]
    M --> N[Rapport reçu]
```

## 9.6. Principales routes API

| Méthode | Route | Fonction |
|---|---|---|
| GET | /health | Vérifier la disponibilité du serveur |
| POST | /api/auth/login | Authentification |
| GET | /api/auth/me | Informations utilisateur |
| GET | /api/emotions/stats | Statistiques émotionnelles |
| GET | /api/emotions/history | Historique émotionnel |
| POST | /api/chat/stream | Conversation en streaming |
| GET | /api/conversations | Liste des conversations |

## 9.7. Prompt réellement utilisé

Le nœud Generate AI Emotional Report utilise
l'expression dynamique suivante :

```javascript
{{ {
  model: "qwen2.5:3b",
  prompt: "Rédige un bilan émotionnel hebdomadaire en français à partir des données suivantes : " + JSON.stringify($json) + ". Présente les observations, les limites des données et des pistes de réflexion bienveillantes. Ne formule aucun diagnostic. Si les données sont insuffisantes, ne déduis aucune tendance émotionnelle.",
  stream: false,
  keep_alive: "30m",
  options: {
    temperature: 0.4,
    num_predict: 400
  }
} }}
```

### Justification des paramètres

| Paramètre | Valeur | Objectif |
|---|---|---|
| model | qwen2.5:3b | Génération locale |
| temperature | 0.4 | Limiter la variabilité |
| num_predict | 400 | Limiter la longueur |
| stream | false | Récupérer le texte complet |
| keep_alive | 30m | Maintenir le modèle chargé |

## 9.8. Traitements déterministes et traitements IA

Les opérations déterministes concernent :

- L'authentification.
- Les appels HTTP.
- Le filtrage des dates.
- Le calcul des statistiques.
- La vérification de has_data.
- Le formatage et l'envoi du rapport.

L'intelligence artificielle intervient pour :

- La classification émotionnelle.
- La génération des réponses conversationnelles.
- La rédaction du bilan personnalisé.

## 9.9. Exécution du workflow

1. Créer un compte fictif dans PersonaMirror AI.
2. Effectuer plusieurs conversations.
3. Autoriser l'enregistrement des émotions.
4. Consulter le tableau de bord émotionnel.
5. Vérifier la disponibilité des données.
6. Ouvrir n8n.
7. Cliquer sur Execute Workflow.
8. Vérifier les résultats intermédiaires.
9. Contrôler le rapport généré.
10. Vérifier sa réception dans Gmail.

## 9.10. Résultat attendu (Output)

Un bilan émotionnel hebdomadaire personnalisé,
rédigé en français et contenant :

- Une synthèse de la période.
- Les principales émotions détectées.
- Les observations issues des statistiques.
- Les limites des données.
- Des pistes de réflexion bienveillantes.

Le rapport ne doit contenir aucune tendance inventée
ni aucun diagnostic médical ou psychologique.

---

# 10. Tests et évaluation

## 10.1. Benchmark du modèle génératif

Depuis le dossier backend :

```bash
python benchmark.py
```

Résultats observés lors de cinq tests locaux :

| Indicateur | Résultat |
|---|---:|
| Requêtes réussies | 5/5 |
| TTFT moyen | 1,33 seconde |
| Latence totale moyenne | 12,74 secondes |
| Vitesse moyenne | 6,89 tokens/seconde |

TTFT : Time To First Token.

## 10.2. Performance du modèle NLP

| Mesure | Temps observé |
|---|---:|
| Premier appel | 5,183 secondes |
| Deuxième appel | 0,0306 seconde |

Le préchargement des modèles permet d'éviter une partie
du coût d'initialisation lors des premières interactions.

Le streaming améliore la réactivité perçue, sans garantir
une réduction de la durée totale de génération.

## 10.3. Validation du workflow

Le workflow n8n a été testé par exécution manuelle.

La planification hebdomadaire autonome, la robustesse
face aux interruptions et l'envoi multi-utilisateurs
restent à valider.

Les mesures présentées correspondent à des essais locaux
limités et non à une évaluation exhaustive des modèles.

---

# 11. Erreurs fréquentes et dépannage

| Erreur | Cause possible | Solution |
|---|---|---|
| HTTP 401 | Authentification invalide | Vérifier les identifiants et le token JWT |
| HTTP 404 | Route incorrecte | Vérifier Swagger |
| Connection refused | Service arrêté | Démarrer FastAPI ou Ollama |
| Port 8001 occupé | Serveur déjà lancé | Vérifier le processus utilisant le port |
| has_data = false | Absence de données | Enregistrer des émotions sur la période |
| Timeout Ollama | Génération trop lente | Vérifier le modèle et le délai configuré |
| Erreur OAuth | Autorisation Gmail invalide | Reconnecter les identifiants Gmail |
| Email non reçu | Erreur d'envoi | Vérifier le nœud Gmail et les courriers indésirables |
| Erreur frontend | Build absent | Exécuter npm run build |

---

# 12. Déploiement temporaire

L'application peut être exposée pour une démonstration
avec Cloudflare Tunnel.

Après avoir démarré FastAPI :

```bash
cloudflared tunnel --url http://127.0.0.1:8001
```

Le lien HTTPS généré dépend du tunnel actif et peut changer
à chaque nouveau lancement.

Le serveur local et le tunnel doivent rester actifs.

Ce mode de déploiement est destiné à la démonstration.
La compatibilité du streaming distant doit être vérifiée.

## Dépôt source

https://github.com/douaebenabou1-boop/PersonaMirror-AI

---

# 13. Confidentialité et contrôle humain

- Authentification des utilisateurs.
- Contrôle d'accès aux conversations.
- Consentement à l'enregistrement des émotions.
- Exécution locale des modèles IA.
- Protection des identifiants et secrets.
- Vérification humaine des résultats générés.

PersonaMirror AI est un outil de réflexion personnelle.
Il ne constitue pas un dispositif de diagnostic médical
ou psychologique.

Les résultats produits doivent être interprétés avec prudence.

---

# 14. Transférabilité

L'architecture peut être adaptée à d'autres utilisateurs,
langues et contextes applicatifs.

Le classifieur émotionnel multilingue facilite le traitement
de messages dans différentes langues.

Une adaptation complète nécessite notamment :

- La modification des prompts.
- La traduction des réponses et des rapports.
- L'adaptation des règles métier.
- La validation de la qualité des résultats.

Le transfert complet vers d'autres contextes reste à évaluer.

---

# 15. Limites et perspectives

## Limites actuelles

- Dépendance aux ressources matérielles locales.
- Risque d'erreur de classification émotionnelle.
- Risque d'hallucination du modèle génératif.
- Hébergement temporaire.
- Évaluation encore limitée.
- Planification autonome à consolider.

## Perspectives d'amélioration

- Mémoire intelligente à long terme avec RAG.
- Mirror Council : discussion entre plusieurs personas.
- Conversation vocale.
- Journal personnel intelligent.
- Monitoring et MLOps.
- Tests automatisés supplémentaires.
- Déploiement permanent.
- Amélioration de la sécurité et de la confidentialité.

---

# 16. Références documentaires

- FastAPI : https://fastapi.tiangolo.com/
- React : https://react.dev/
- Ollama : https://ollama.com/
- Qwen2.5 : https://ollama.com/library/qwen2.5
- Hugging Face : https://huggingface.co/
- n8n : https://docs.n8n.io/
- Gmail API : https://developers.google.com/workspace/gmail/api
- Cloudflare : https://developers.cloudflare.com/

---

### PersonaMirror AI — EMSI Rabat

**Different minds. Same you.**

© 2026 — Projet académique
