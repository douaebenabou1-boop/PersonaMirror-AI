# ✨ PersonaMirror AI

### Different minds. Same you.

Plateforme conversationnelle intelligente combinant l'intelligence
artificielle générative, l'analyse émotionnelle, la personnalisation
des interactions et l'automatisation des bilans émotionnels.

**Établissement :** EMSI Rabat  
**Encadrante :** Mme Hasnaa Chaabi  
**Année universitaire :** 2026-2027

---

## 🎯 Présentation du projet

PersonaMirror AI propose une expérience conversationnelle permettant
à l'utilisateur d'explorer différentes perspectives de lui-même
à travers quatre personas intelligents.

- 🔮 Moi du futur : projection et objectifs.
- 🧠 Moi rationnel : analyse et prise de décision.
- 💗 Moi émotionnel : écoute et compréhension des émotions.
- 🎨 Moi créatif : imagination et exploration des possibilités.

## 🚀 Fonctionnalités

- Authentification des utilisateurs.
- Personnalisation du profil et des avatars.
- Conversations avec quatre personas IA.
- Génération progressive des réponses en streaming.
- Historique des conversations.
- Classification émotionnelle multilingue.
- Enregistrement des émotions avec consentement.
- Tableau de bord émotionnel sur 7 et 30 jours.
- Workflow n8n de génération de bilans émotionnels hebdomadaires.

## 🛠️ Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Python | Développement backend et IA |
| FastAPI | API REST |
| React.js | Interface utilisateur |
| Vite | Développement et compilation frontend |
| Three.js | Personnalisation des avatars 3D |
| SQLite | Persistance des données |
| SQLAlchemy | Gestion des modèles de données |
| Qwen2.5:3b | Génération des réponses |
| Ollama | Exécution locale du LLM |
| Hugging Face Transformers | Classification émotionnelle |
| PyTorch | Inférence du modèle NLP |
| n8n | Automatisation des bilans |
| Gmail API | Envoi des rapports par email |
| Cloudflare Tunnel | Exposition temporaire de l'application |
| GitHub | Versionnement du code source |

## 🏗️ Architecture globale

```mermaid
flowchart TD
    U[Utilisateur] --> F[Frontend React]
    F <--> API[Backend FastAPI]
    API <--> DB[(SQLite)]
    API --> NLP[Classificateur émotionnel]
    API <--> LLM[Ollama - Qwen2.5]
    N8N[Workflow n8n] --> API
    N8N --> LLM
    N8N --> MAIL[Gmail API]
```

## 📂 Structure du projet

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
│   └── benchmark_api.py
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── workflows/
└── README.md
```

## ⚙️ Installation et lancement

### 1. Cloner le dépôt

```bash
git clone https://github.com/douaebenabou1-boop/PersonaMirror-AI.git
cd PersonaMirror-AI
```

### 2. Installer le backend

Sous Windows :

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
```

Configurer les variables d'environnement nécessaires à
l'authentification, sans publier les clés secrètes.

### 3. Installer le modèle Ollama

Installer Ollama, démarrer son service, puis exécuter :

```bash
ollama pull qwen2.5:3b
```

### 4. Compiler le frontend

Depuis la racine du projet :

```bash
cd frontend
npm install
npm run build
```

### 5. Démarrer l'application

Depuis le dossier backend, avec l'environnement virtuel activé :

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Application : http://127.0.0.1:8001

Documentation Swagger : http://127.0.0.1:8001/docs

## 🔄 Automatisation avec n8n

Le workflow est disponible dans le dossier `workflows/`.

Il permet de :

1. Déclencher le processus de bilan hebdomadaire.
2. S'authentifier auprès de l'API.
3. Récupérer les statistiques émotionnelles.
4. Vérifier la disponibilité des données.
5. Générer un rapport avec le LLM.
6. Mettre en forme le rapport.
7. Envoyer le bilan par email.

Pour reproduire le workflow, importer le fichier JSON dans
n8n et configurer les identifiants API et Gmail.

## 📊 Évaluation des performances

Benchmark local réalisé sur cinq requêtes Ollama :

| Indicateur | Résultat |
|---|---:|
| Requêtes réussies | 5/5 |
| Temps moyen avant le premier token | 1,33 s |
| Temps total moyen | 12,74 s |
| Vitesse moyenne de génération | 6,89 tokens/s |

Le préchargement des modèles et le streaming améliorent
la réactivité perçue de l'application.

Ces mesures correspondent à un test local limité et ne
constituent pas une évaluation générale de la qualité des réponses.

## 🔐 Confidentialité

- Contrôle d'accès aux conversations.
- Enregistrement émotionnel soumis au consentement.
- Exécution locale du modèle génératif.
- Exclusion des identifiants et secrets du dépôt Git.

PersonaMirror AI est un outil de réflexion personnelle,
et non un dispositif de diagnostic médical ou psychologique.

## 🔭 Perspectives d'amélioration

- Mémoire intelligente à long terme avec RAG.
- Conversation vocale.
- Communication entre les quatre personas.
- Évaluation approfondie des modèles IA.
- Monitoring des performances.
- Déploiement permanent sur un serveur.
- Renforcement de la sécurité et des tests automatisés.

---

© 2026 — PersonaMirror AI

Projet académique — EMSI Rabat
