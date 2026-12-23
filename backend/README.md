# Backend FasoHoops.BF

API REST en Java 17, Spring Boot 4.0.11 et PostgreSQL 16. Le code présent est un monolithe modulaire en couches; les domaines joueurs, clubs, recrutement, événements, consentement, statistiques et paiements restent à implémenter. Voir le [plan backend](../PLAN-IMPLEMENTATION-BACKEND.md) et les [exigences API](../docs/backend-requirements.md).

## Démarrage local

Prérequis : Java 17+, Docker avec Compose v2. Depuis `backend/` :

```bash
cp .env.example .env
# Remplacer au minimum les valeurs CHANGE_ME dans .env.
docker compose up -d --build
curl -fsS http://localhost:8080/actuator/health
```

Compose démarre l’API et PostgreSQL. Les migrations Flyway créent le schéma (`V1` sentinelle, `V2` comptes et refresh tokens). Pour arrêter les services : `docker compose down`; `docker compose down -v` supprime aussi la base locale.

Le profil `dev` est celui de Compose. Le profil `test` utilise PostgreSQL Testcontainers et requiert un daemon Docker. Le profil `prod` exige les secrets et paramètres de base de données décrits dans `.env.example`; le port management par défaut est séparé du port public.

## API réellement disponible

Le préfixe est `/api/v1`. Les endpoints d’authentification présents sont :

| Méthode et chemin | Accès | Comportement |
|---|---|---|
| `GET /api/v1/auth/csrf` | Public | Émet le cookie CSRF et renvoie le jeton à recopier dans `X-XSRF-TOKEN`. |
| `POST /api/v1/auth/register` | Public + CSRF | Crée un compte `PENDING`; le rôle `ADMIN` ne peut pas être choisi. |
| `POST /api/v1/auth/login` | Public + CSRF | Émet un access token et un refresh token cookie si les identifiants sont valides et le compte n’est pas `REJECTED`. |
| `POST /api/v1/auth/refresh` | Cookie + CSRF + Origin autorisée | Fait tourner le refresh token; le rejeu révoque sa famille. |
| `POST /api/v1/auth/logout` | Authentifié + CSRF + Origin autorisée | Révoque la famille du refresh token présenté et expire le cookie. |
| `GET /api/v1/auth/me` | Authentifié | Renvoie l’identité et le statut de validation. |
| `GET /actuator/health` | Public | Santé de l’application. |
| `GET /v3/api-docs` | Selon le profil | Spécification OpenAPI JSON; aucune interface Swagger UI n’est embarquée. |

L’access token est renvoyé dans le corps JSON et doit rester en mémoire côté client. Le refresh token est `HttpOnly`, stocké côté serveur sous SHA-256 et configuré `SameSite=Strict`; le cookie est `Secure` en production. Les mutations exigent CSRF. Les comptes `PENDING` peuvent ouvrir une session pour les parcours de compte, mais leurs opérations métier devront exiger explicitement `ACCOUNT_APPROVED`; le compte `REJECTED` ne peut ni ouvrir ni renouveler une session.

Les limites de débit sont configurées par endpoint et par fenêtre, avec une adresse cliente résolue par `ClientIpResolver`. Les compteurs restent en mémoire par instance; un stockage partagé est requis avant un déploiement multi-instance. `X-Forwarded-For` n’est pris en compte que si le pair direct appartient aux CIDR `TRUSTED_PROXY_ADDRESSES`; le proxy de confiance doit nettoyer et ajouter cet en-tête correctement. L’étape A2 implémente aussi la vérification d’adresse e-mail, la récupération/réinitialisation du mot de passe, le MFA TOTP obligatoire pour `ADMIN`/`CLUB`, le délai progressif après échecs, l’audit et la purge des jetons expirés. La validation CI et les tests d’intégration restent nécessaires avant de considérer A2 terminée.

## Structure actuelle

```text
src/main/java/bf/fasohoops/api/
├── auth/       contrôleur et service d’authentification, comptes et sessions
├── common/     erreurs RFC 9457 et pagination commune
└── config/     sécurité, CSRF, CORS, JWT et OpenAPI
src/main/resources/
├── application*.yml
└── db/migration/  V1 et V2 Flyway
src/test/java/bf/fasohoops/api/
└── tests Web MVC et intégration PostgreSQL/Testcontainers
```

## Vérification

```bash
./mvnw -B clean verify
```

`verify` comprend les tests d’intégration PostgreSQL et nécessite Docker. Pour construire l’image locale : `docker build -t fasohoops-api:local .`. Le workflow GitHub Actions exécute Frontend CI, Backend CI, OWASP Dependency Check et Docker/Trivy; le check agrégé échoue si l’un des jobs échoue ou est ignoré.

En développement, OpenAPI JSON est exposé par défaut. En production il est désactivé par défaut et ne s’active qu’avec `OPENAPI_ENABLED=true`. Les secrets de production sont fournis par variables d’environnement, jamais par des valeurs commitées.
