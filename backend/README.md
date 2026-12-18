# FasoHoops.BF — Backend API

> Plateforme nationale de recrutement de basketteurs au Burkina Faso  
> Réalisée avec la **Fédération Burkinabè de Basketball (FEBBA)**

---

## Prérequis

| Outil | Version minimale |
|---|---|
| JDK | 17 LTS (Temurin recommandé) |
| Maven | 3.9+ (ou utiliser `./mvnw` inclus) |
| Docker | 24+ |
| Docker Compose | v2 |
| Git | 2.40+ |

---

## Démarrage rapide

### 1. Cloner et configurer l'environnement

```bash
git clone <url-du-depot>
cd Fasohoops2/backend

# Copier le fichier d'exemple et remplir les valeurs
cp .env.example .env
# Éditer .env avec vos valeurs (DB_PASSWORD, etc.)
```

### 2. Lancer l'environnement local (API + PostgreSQL)

```bash
docker compose up -d --build
docker compose logs -f api
```

L'API est disponible sur **http://localhost:8080**

### 3. Vérifier que l'API est saine

```bash
curl -s http://localhost:8080/actuator/health
# Attendu : {"status":"UP"}
```

### 4. Exporter le contrat OpenAPI pour le frontend

```bash
curl -s http://localhost:8080/v3/api-docs -o openapi.json
```

---

## Commandes de développement

```bash
# Build et tests complets (identique à la CI)
./mvnw -B clean verify

# Tests seuls
./mvnw -B test

# Une classe de test précise
./mvnw -B test -Dtest=HealthCheckIntegrationTest

# Rapport de couverture JaCoCo (ouvrir target/site/jacoco/index.html)
./mvnw -B verify

# Build de l'image Docker
docker build -t fasohoops-api:local .

# Arrêter l'environnement local
docker compose down

# Arrêter et supprimer les volumes (reset complet de la base)
docker compose down -v
```

> **Note Windows** : utiliser `mvnw.cmd` à la place de `./mvnw`

---

## Structure du projet

```
backend/
├── src/main/java/bf/fasohoops/api/
│   ├── FasohoopsApiApplication.java   # Point d'entrée
│   ├── common/
│   │   ├── error/                     # RFC 9457 — format d'erreur uniforme
│   │   └── pagination/                # PageResponse<T>
│   ├── config/
│   │   ├── SecurityConfig.java        # Spring Security, CSRF et bearer JWT
│   │   ├── CorsConfig.java            # CORS liste blanche
│   │   ├── JwtConfig.java             # Signature/validation JWT HS256
│   │   ├── CsrfController.java        # Endpoint /api/v1/auth/csrf
│   │   ├── CookieAuthOriginFilter.java
│   │   ├── SpaCsrfTokenRequestHandler.java
│   │   ├── SecurityProblemResponses.java
│   │   └── OpenApiConfig.java         # OpenAPI 3.1 (/v3/api-docs)
│   └── auth/                          # Étape 1 : inscription, login, refresh, logout, /me
├── src/main/resources/
│   ├── application.yml                # Config commune
│   ├── application-dev.yml            # Profil développement
│   ├── application-test.yml           # Profil tests (Testcontainers)
│   ├── application-prod.yml           # Profil production
│   └── db/migration/
│       ├── V1__init_schema.sql        # Migration Flyway initiale
│       └── V2__auth_accounts_and_refresh_tokens.sql
├── src/test/java/bf/fasohoops/api/
│   ├── AbstractIntegrationTest.java   # Base Testcontainers PostgreSQL
│   ├── ApplicationContextTest.java    # AC-0-1
│   ├── FlywayMigrationIntegrationTest.java  # AC-0-3, AC-0-4
│   └── HealthCheckIntegrationTest.java      # AC-0-2
├── Dockerfile                         # Multi-étapes, non-root
├── docker-compose.yml                 # Dev local
├── .env.example                       # Template variables d'environnement
└── pom.xml
```

---

## Profils Spring

| Profil | Activation | Usage |
|---|---|---|
| `dev` | `SPRING_PROFILES_ACTIVE=dev` | Développement local avec Docker Compose |
| `test` | `@ActiveProfiles("test")` dans les tests | Tests d'intégration Testcontainers |
| `prod` | `SPRING_PROFILES_ACTIVE=prod` | Production — toutes les valeurs via env vars |

---

## Endpoints exposés

| Endpoint | Accès | Description |
|---|---|---|
| `GET /api/v1/auth/csrf` | Public | Initialise le cookie CSRF `XSRF-TOKEN` |
| `POST /api/v1/auth/register` | Public | Inscription + cookie `refresh_token` |
| `POST /api/v1/auth/login` | Public | Connexion + access JWT + cookie `refresh_token` |
| `POST /api/v1/auth/refresh` | Public (cookie) | Rotation du refresh token |
| `POST /api/v1/auth/logout` | Authentifié | Révocation de la famille de tokens |
| `GET /api/v1/auth/me` | Authentifié | Compte courant |
| `GET /actuator/health` | Public | Santé de l'application |
| `GET /v3/api-docs` | Dev uniquement | Contrat OpenAPI JSON (Swagger UI désactivé) |

---

## Contrat d'API (frontend)

- **Préfixe :** `/api/v1`
- **Format :** JSON `camelCase`, dates ISO-8601 UTC
- **Erreurs :** RFC 9457 (`application/problem+json`) avec champ d'extension `code` stable
- **Pagination :** `{ content, page, size, totalElements, totalPages }`
- **Auth :** `Authorization: Bearer <token>` + cookie refresh `HttpOnly/Secure`
- **Frontend config :** `credentials: include` dans toutes les requêtes

Générer les types TypeScript :
```bash
npx openapi-typescript http://localhost:8080/v3/api-docs -o src/types/api.d.ts
```

---

## CI/CD (GitHub Actions)

| Job | Déclencheur | Description |
|---|---|---|
| Frontend CI | Push / PR sur `dev`, `main` | Lint, typecheck, tests et build Next.js |
| Backend CI | Push / PR sur `dev`, `main` | `./mvnw -B clean verify` + rapport JaCoCo |
| OWASP Dependency Check | Push / PR sur `dev`, `main` | Scan CVE dépendances (CVSS 9+) |
| Docker Build & Trivy Scan | Push / PR sur `dev`, `main` | Scan de l'image Docker (CRITICAL, HIGH) |
| Build & Test | Push / PR sur `dev`, `main` | Agrégateur requis sur `dev-rules` |

---

## Scan de sécurité (local)

```bash
# Dépendances
./mvnw -B org.owasp:dependency-check-maven:check

# Image Docker
docker build -t fasohoops-api:local .
trivy image fasohoops-api:local
```

---

## Variables d'environnement requises

Voir [.env.example](.env.example) pour la liste complète.

**Ne jamais commiter de valeurs réelles dans Git.**

---

## Stack technique

| Domaine | Choix |
|---|---|
| Langage | Java 17 LTS |
| Framework | Spring Boot 4.0.10 |
| Sécurité | Spring Security, JWT HS256, Argon2id (BCrypt coût 12 en repli), rotation du refresh token, CSRF |
| Base de données | PostgreSQL 16, JPA/Hibernate, Flyway |
| Temps réel | WebSocket + STOMP |
| Médias | Cloudinary |
| Paiement | CinetPay |
| Tests | JUnit 5, Testcontainers, MockMvc, JaCoCo |
| Déploiement | Docker, GitHub Actions |

