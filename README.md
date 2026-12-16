# GeoAssist

GeoAssist aide les clients à signaler et suivre des interventions techniques sur leurs sites. Les techniciens trouvent les demandes proches, les prennent en charge et mettent à jour leur avancement.

## Technologies

- Backend : Node.js, Express, MongoDB, Mongoose, Joi, JWT, Socket.IO
- Frontend : React, Vite, React Router, Axios, Tailwind CSS, Leaflet

## Démarrage local

Prérequis : Node.js et une instance MongoDB locale.

1. Démarrer le backend :

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

   Vérifiez que `MONGO_URI` pointe vers votre MongoDB local. Par défaut, le fichier d’exemple utilise `mongodb://localhost:27017/geoassist`.

2. Démarrer le frontend dans un autre terminal :

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

3. Ouvrir l’adresse affichée par Vite, généralement `http://localhost:5173`.

Pour Docker Compose, le backend utilise le nom de service MongoDB `mongodb`; la configuration Compose remplace `MONGO_URI` automatiquement.

## GeoAssist V2

- Priorités d’intervention et recherche proche pondérée par priorité
- Gestion du parc d’équipements par site
- Notifications persistantes et temps réel pour clients et techniciens
- Échéances, mesures et alertes SLA calculées côté serveur

Les routes, paramètres, droits et exemples de réponses sont décrits dans [backend/API.md](backend/API.md). Les variables de configuration sont documentées dans [backend/.env.example](backend/.env.example).

## Vérification

```bash
npm --prefix backend test -- --runInBand
npm --prefix frontend run lint
npm --prefix frontend run build
```

Les tests backend couvrent les règles de priorité, l’accès aux équipements, l’authentification des sockets, l’isolation des salles privées et les calculs/alertes SLA.
