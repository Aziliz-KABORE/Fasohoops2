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

### 4. Explorer l'API (Swagger UI)

Ouvrir **http://localhost:8080/swagger-ui.html**

### 5. Exporter le contrat OpenAPI pour le frontend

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
│   │   └── OpenApiConfig.java         # OpenAPI 3.1
│   ├── auth/                          # Étape 1 : authentification
│   ├── user/                          # Étape 1 : comptes utilisateurs
│   ├── profile/                       # Étape 3 : profils et liens
│   ├── search/                        # Étape 6 : recherche
│   ├── offer/                         # Étape 7 : offres et candidatures
│   ├── messaging/                     # Étape 8 : messagerie temps réel
│   ├── event/                         # Étape 9 : événements
│   ├── stats/                         # Étape 10 : statistiques
│   ├── admin/                         # Étape 11 : administration
│   └── payment/                       # Étape 12 : paiement CinetPay
├── src/main/resources/
│   ├── application.yml                # Config commune
│   ├── application-dev.yml            # Profil développement
│   ├── application-test.yml           # Profil tests (Testcontainers)
│   ├── application-prod.yml           # Profil production
│   └── db/migration/
│       └── V1__init_schema.sql        # Migration Flyway initiale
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
| `GET /actuator/health` | Public | Santé de l'application |
| `GET /v3/api-docs` | Dev uniquement | Contrat OpenAPI JSON |
| `GET /swagger-ui.html` | Dev uniquement | Interface Swagger UI |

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
| Build & Test | Push sur main/develop, PR | `./mvnw clean verify` + rapport JaCoCo |
| OWASP Dependency Check | Push sur main | Analyse des vulnérabilités des dépendances |
| Docker Build + Trivy | Push sur main | Scan de l'image Docker |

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

