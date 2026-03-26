# EduConnect

**Espace Numérique de Travail pour les établissements scolaires privés en Côte d'Ivoire**

EduConnect est une plateforme web mobile-first qui centralise toute la gestion scolaire en un seul outil : notes, absences, paiements mobile money, messagerie, emploi du temps et tableau de bord de pilotage. Conçue spécifiquement pour le contexte ivoirien, elle intègre Orange Money, Wave et MTN MoMo, et communique avec les parents via WhatsApp.

---

## Fonctionnalités

### Pack Essentiel (MVP)
- **Gestion des notes** — Saisie par matière/classe, calcul automatique des moyennes, bulletins PDF
- **Suivi des absences** — Appel numérique par les enseignants, notifications automatiques aux parents
- **Alertes WhatsApp/SMS** — Absences, notes, événements scolaires, rappels de paiement
- **Tableau de bord direction** — Effectifs, taux d'absentéisme, état des paiements, résultats moyens
- **Profils utilisateurs** — Direction, enseignants, parents, élèves avec droits d'accès adaptés

### Pack Pro (Phase 2)
- **Paiement mobile money** — Orange Money, Wave, MTN MoMo intégrés
- **Inscriptions en ligne** — Formulaire dématérialisé avec paiement intégré
- **Espace cours** — Dépôt de supports (PDF, vidéos) par les enseignants
- **Emploi du temps** — Planning hebdomadaire avec notifications de changement
- **Génération de documents** — Attestations, relevés de notes, certificats en PDF

---

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| Frontend | Next.js 14 (React) — App Router |
| Backend | API Routes Next.js |
| Base de données | SQLite via Prisma ORM |
| Authentification | JWT (jose) + cookies HttpOnly |
| Hashage | bcryptjs |
| Style | CSS custom (mobile-first, design system) |

---

## Installation

### Prérequis
- **Node.js** 18+ ([télécharger ici](https://nodejs.org/))
- **npm** (inclus avec Node.js)

### Étapes

```bash
# 1. Cloner le repository
git clone https://github.com/VOTRE-USERNAME/educonnect.git
cd educonnect

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env

# 4. Initialiser la base de données et insérer les données de démo
npm run setup

# 5. Lancer le serveur de développement
npm run dev
```

L'application sera accessible sur **http://localhost:3000**

---

## Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
|------|-------------|--------------|
| **Direction** | `direction@saintemarie.ci` | `admin123` |
| **Enseignant** | `diallo@saintemarie.ci` | `prof123` |
| **Parent** | `+22507894512` | `parent123` |

---

## Structure du projet

```
educonnect/
├── prisma/
│   ├── schema.prisma        # Schéma de la base de données
│   └── seed.mjs             # Script de données de démonstration
├── public/
│   └── manifest.json        # Configuration PWA
├── src/
│   ├── app/
│   │   ├── api/              # API Routes (backend)
│   │   │   ├── auth/         # Login, logout, session
│   │   │   ├── attendance/   # Gestion des absences
│   │   │   ├── dashboard/    # Données tableau de bord
│   │   │   ├── grades/       # Notes et bulletins
│   │   │   ├── messages/     # Messagerie
│   │   │   ├── payments/     # Paiements mobile money
│   │   │   └── schedule/     # Emploi du temps
│   │   ├── login/            # Page de connexion
│   │   ├── parent/           # Dashboard parent
│   │   ├── direction/        # Dashboard direction
│   │   ├── enseignant/       # Espace enseignant
│   │   ├── notes/            # Relevé de notes détaillé
│   │   ├── paiement/         # Paiement de scolarité
│   │   ├── messagerie/       # Messagerie
│   │   ├── emploi-du-temps/  # Emploi du temps
│   │   ├── globals.css       # Design system CSS
│   │   └── layout.tsx        # Layout principal
│   ├── components/
│   │   └── BottomNav.tsx     # Navigation mobile
│   └── lib/
│       ├── auth.ts           # Gestion JWT et sessions
│       └── prisma.ts         # Client Prisma
├── package.json
├── next.config.mjs
├── tsconfig.json
└── .env.example
```

---

## Philosophie produit

- **Mobile-first** — 80% des utilisateurs en Côte d'Ivoire accèdent à Internet via mobile
- **Adapté au contexte local** — Mobile money natif, alertes WhatsApp, optimisé pour connexions lentes
- **Simple d'utilisation** — Interface intuitive utilisable en 5 minutes sans formation
- **Progressif** — L'école choisit les modules dont elle a besoin

---

## Utilisateurs cibles

| Profil | Besoins |
|--------|---------|
| **Direction** | Tableau de bord, suivi paiements, statistiques, documents officiels |
| **Enseignants** | Saisie notes, appel absences, dépôt de cours, cahier de textes |
| **Parents** | Suivi notes/bulletins, notifications absences, paiement scolarité |
| **Élèves** | Consultation notes, emploi du temps, accès aux cours |

---

## Modèle économique

| Pack | Tarif/mois | Inclus |
|------|-----------|--------|
| **Essentiel** | 50 000 – 100 000 FCFA | Notes, absences, alertes, dashboard |
| **Pro** | 150 000 – 250 000 FCFA | + paiement mobile money, inscriptions, cours |
| **Premium** | 300 000+ FCFA | + personnalisation, e-learning, API |

---

## Déploiement en production

```bash
# Build de production
npm run build

# Lancer en production
npm start
```

Pour le déploiement, les hébergeurs recommandés sont :
- **Vercel** (recommandé pour Next.js)
- **DigitalOcean App Platform**
- **Railway**

---

## Licence

Projet privé — Tous droits réservés.

---

*EduConnect — Mars 2026 — Document confidentiel*
