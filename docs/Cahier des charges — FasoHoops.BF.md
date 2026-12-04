# Cahier des charges — FasoHoops.BF

Nov 20, 2026 · @Iso

## 1. Contexte, problématique, enjeux et objectifs

FasoHoops.BF est une plateforme nationale qui remplace le recrutement informel des basketteurs burkinabè par un outil numérique unique, mobile-first, réalisé avec la Fédération Burkinabè de Basketball (FEBBA).

### 1.1. Contexte

Le basketball est l'un des sports les plus pratiqués au Burkina Faso, à l'école, à l'université et dans les championnats de la FEBBA. Le vivier de jeunes talents (U15, U18, U20) est important, mais le repérage repose sur le bouche-à-oreille, la présence physique aux tournois et les contacts personnels des entraîneurs. Les talents hors de Ouagadougou et de Bobo-Dioulasso sont peu visibles. Les clubs et les agents n'ont aucun outil central de recherche, et la FEBBA n'a pas de vue consolidée du vivier national.

Le contexte impose trois contraintes structurantes : connectivité inégale et coût élevé des données mobiles, smartphone comme terminal principal, et forte proportion de joueurs mineurs à protéger.

### 1.2. Problématique

*Comment faciliter, structurer et professionnaliser la mise en relation entre les talents basketteurs burkinabè et les clubs, entraîneurs et recruteurs, tout en centralisant les données du basketball national ?*

### 1.3. Enjeux majeurs

| N° | Enjeu | Impact sur le projet |
| --- | --- | --- |
| 1 | Gouvernance et structuration | Intégration aux processus officiels FEBBA (licences, statuts des clubs) |
| 2 | Infrastructures sportives | Le module Événements recense et planifie l'usage des infrastructures |
| 3 | Formation et encadrement | Profil Entraîneur valorisant qualifications et résultats |
| 4 | Basket féminin | Représentation équitable des profils et compétitions féminines |
| 5 | Rayonnement international | Recherche et portfolio vidéo accessibles aux recruteurs étrangers |
| 6 | Financement | Diversification : abonnements, sponsoring, subventions |

### 1.4. Objectif principal

Doter le basketball burkinabè d'une plateforme numérique nationale unique pour recenser, valoriser et mettre en relation talents, clubs, entraîneurs et recruteurs, utilisable même avec une connectivité limitée.

### 1.5. Objectifs stratégiques

| N° | Objectif | Priorité |
| --- | --- | --- |
| O1 | Centraliser les données des talents (profils, statistiques, vidéos) | Haute |
| O2 | Professionnaliser le recrutement (recherche, offres, candidatures) | Haute |
| O3 | Valoriser les acteurs (joueurs, clubs, entraîneurs, agents) | Haute |
| O4 | Faciliter la mise en relation sécurisée | Moyenne |
| O5 | Appuyer la FEBBA dans la gouvernance (validation, licences, suivi national) | Moyenne |

## 2. Périmètre inclus et exclu

La phase 1 couvre le recrutement, la mise en relation et l'administration FEBBA ; elle exclut tout ce qui touche aux transferts, au direct vidéo et à l'IA.

### 2.1. Inclus

- Profils joueurs : portfolio (photos, vidéos), statistiques individuelles, objectifs professionnels
- Profils clubs, entraîneurs et agents : structure, besoins, CV, résultats, joueurs suivis ou représentés
- Moteur de recherche multi-critères et recommandations
- Offres de recrutement et candidatures
- Messagerie interne sécurisée et notifications en temps réel
- Gestion des événements : tournois, stages, camps de détection
- Tableaux de bord statistiques individuels et collectifs, export PDF et Excel
- Administration FEBBA : validation des comptes, licences, modération
- Consentement parental et protection des mineurs
- Abonnements clubs payés par Mobile Money (voir section 10)

### 2.2. Exclu (phase 1)

- Gestion financière et administrative des contrats de transfert
- Système officiel de mutation (reste une prérogative de la FEBBA)
- Streaming vidéo en direct des matchs
- Analyse vidéo automatisée par intelligence artificielle
- Application mobile native iOS/Android (la PWA couvre le besoin au lancement)

## 3. Acteurs, parties prenantes et relations entre utilisateurs

La plateforme a six types de comptes (joueur, club, entraîneur, agent, administrateur FEBBA, parent ou tuteur) reliés entre eux par des liens qui déterminent qui voit quoi.

### 3.1. Parties prenantes

| Acteur | Rôle | Besoins principaux | Contraintes |
| --- | --- | --- | --- |
| Joueurs | Utilisateurs finaux | Visibilité, simplicité, accès mobile | Beaucoup de mineurs ; connexion limitée en zone rurale |
| Clubs | Recruteurs, gestionnaires | Recherche fiable de talents, gestion de l'effectif | Moyens humains et numériques limités |
| Entraîneurs | Prescripteurs, encadrement | Valoriser leur expertise, organiser des stages, suivre leurs joueurs | Reconnaissance officielle variable |
| Agents | Intermédiaires | Suivre les joueurs représentés, contacter les clubs | Souvent basés à l'étranger |
| FEBBA | Autorité de tutelle, administrateur | Vue d'ensemble du vivier, validation des licences | Ressources techniques limitées |
| Ministère des Sports | Partenaire institutionnel, financeur potentiel | Indicateurs de développement du sport | Contraintes budgétaires |
| Partenaires et sponsors | Financeurs | Visibilité, retour sur investissement | Exigences de reporting |
| Parents et tuteurs | Responsables légaux des joueurs mineurs | Contrôler l'exposition de leur enfant | Disponibilité, littératie numérique |

### 3.2. Influence et intérêt

| Acteur | Influence | Intérêt | Stratégie |
| --- | --- | --- | --- |
| FEBBA | Élevée | Élevé | Partenaire clé, implication continue |
| Ministère des Sports | Élevée | Moyen | Maintenir satisfait, reporting régulier |
| Clubs | Moyenne | Élevé | Impliquer, comité utilisateur |
| Entraîneurs | Moyenne | Moyen | Impliquer, valoriser leur expertise |
| Joueurs | Faible | Élevé | Informer et accompagner |
| Agents | Moyenne | Moyen | Tenir informé |
| Sponsors | Moyenne | Faible à moyen | Solliciter au besoin |

### 3.3. Acteurs du projet

- **Comité de pilotage :** FEBBA, Ministère des Sports, porteurs du projet ; valide orientations et livrables.
- **Équipe projet :** chef de projet, lead développeur, front-end, back-end, DevOps, UI/UX.
- **Comité utilisateur :** représentants de clubs, joueurs et entraîneurs ; valide l'ergonomie.

### 3.4. Personas

- **Amadou, 17 ans**, joueur U18 à Ouagadougou : veut être repéré sans se déplacer, avec un smartphone d'entrée de gamme.
- **Mme Diallo**, présidente d'un club féminin à Bobo-Dioulasso : veut recruter hors de son réseau local.
- **M. Traoré**, entraîneur national des jeunes : veut des statistiques consolidées et valoriser son parcours.
- **Un agent international :** veut des données fiables et une messagerie sécurisée.

### 3.5. Relations entre utilisateurs

| Lien | Cardinalité | Données propres au lien |
| --- | --- | --- |
| Joueur ↔ Club (affiliation) | Un joueur a 0 ou 1 club actif ; un club a N joueurs | Dates, numéro de licence, saison, statut ; historique conservé |
| Joueur ↔ Parent ou tuteur | Un mineur a 1 à 2 tuteurs ; un tuteur peut avoir plusieurs enfants | Type de lien, date et version du consentement, retrait possible |
| Joueur ↔ Entraîneur (suivi) | N à N | Période, équipe, statut |
| Joueur ↔ Agent (mandat) | N à N, un seul agent actif par joueur | Dates, exclusivité, statut ; accepté par le joueur ou son tuteur |
| Entraîneur ↔ Club | Un entraîneur a 0 à N clubs ou équipes | Rôle (principal, adjoint), période |
| Club ↔ Équipe ↔ Joueur | Un club a plusieurs équipes (U15, U18, féminines) | Catégorie, saison |
| Club ↔ Offre ↔ Joueur | Un club publie N offres ; un joueur postule à N offres | Statut de candidature |
| FEBBA → Club, Entraîneur, Agent | La FEBBA valide N comptes | Validateur, date, décision, motif de refus |

Un lien entre deux comptes est **demandé puis confirmé** par l'autre partie (par exemple un mandat d'agent ou un rattachement à un club). Les droits d'accès en découlent : un entraîneur ne voit les statistiques détaillées que de ses joueurs, un agent que de son portefeuille.

## 4. Étude de faisabilité et PESTEL

Le projet est réalisable : les technologies sont mûres, aucune plateforme existante ne répond au contexte burkinabè, et les points à sécuriser sont le financement récurrent, la validation FEBBA et la protection des mineurs.

### 4.1. Faisabilité technique et benchmark

| Plateforme | Positionnement | Limite pour le contexte burkinabè |
| --- | --- | --- |
| PickElites | Basketball, CV sportif digital | Non localisée en Afrique de l'Ouest, pas d'intégration fédérale |
| StadiumPrime | Recrutement multisport gratuit | Généraliste, aucune gestion de licences fédérales |
| CVsports | Multisport gratuit | Peu adaptée au mobile et au faible débit |
| SportFWD | Mise en relation sportive généraliste | Faible spécialisation basket, pas d'ancrage local |

Ce benchmark est illustratif, fondé sur le positionnement public des plateformes ; il doit être revalidé par une veille documentée avant la conception. Le défi technique principal est l'adaptation locale : mobile-first, faible débit, hébergement avec une bonne latence pour l'Afrique de l'Ouest.

### 4.2. Faisabilité financière

Le coût de la première année est estimé à 43 – 69 M FCFA, pour un financement mobilisable de 45 – 75 M FCFA (section 10). Les années suivantes, les coûts récurrents (13 – 22 M FCFA par an) dépassent les abonnements estimés (5 – 10 M FCFA par an) : la pérennité dépend de subventions et de sponsors renouvelés ou d'une hausse des abonnés.

### 4.3. Faisabilité juridique

- Conformité à la législation burkinabè sur les données personnelles (vérification juridique à faire : déclaration ou autorisation auprès de l'autorité compétente)
- Convention-cadre officielle avec la FEBBA : responsabilités, accès aux données de licence
- Consentement parental explicite et vérifiable pour tout joueur mineur
- CGU et politique de confidentialité, inspirées du RGPD
- Droit d'accès, de suppression et d'export des données

### 4.4. Faisabilité temporelle

Le planning détaillé figure en section 9. La contrainte retenue est que cadrage, conception et déploiement totalisent au plus 2 mois (8 semaines) ; la durée totale du projet dépend du temps alloué au développement.

### 4.5. Analyse PESTEL

| Facteur | Constat | Implication |
| --- | --- | --- |
| Politique | Soutien affiché des pouvoirs publics, Ministère des Sports et fédération structurée | Partenariat institutionnel, convention-cadre robuste |
| Économique | Pouvoir d'achat limité, données mobiles chères, sport amateur peu monétisé | Modèle freemium, subventions et sponsoring |
| Socioculturel | Basketball très populaire chez les jeunes, écart de visibilité avec le basket féminin, nombreux mineurs | Protection des mineurs, valorisation du basket féminin |
| Technologique | Couverture mobile inégale, 3G dominante hors grandes villes, smartphone principal | Mobile-first, compression des médias, mode dégradé sans vidéo |
| Écologique | Empreinte numérique faible, pas de contrainte réglementaire spécifique | Impact marginal |
| Légal | Cadre de protection des données en construction, statuts FEBBA pour les licences | Anticiper la conformité, alignement contractuel avec la FEBBA |

## 5. Besoins fonctionnels : modules, user stories, interfaces par rôle

La plateforme se compose de cinq modules fonctionnels, de 14 cas d'utilisation et d'environ 60 interfaces réparties entre sept profils.

### 5.1. Modules

| Module | Fonctions |
| --- | --- |
| 1. Authentification et profils | Inscription multi-rôles, validation FEBBA des clubs, entraîneurs et agents, profils par rôle, consentement parental |
| 2. Recherche et mise en relation | Moteur multi-critères (poste, âge, taille, poids, niveau, localisation, statistiques), recommandations, offres, candidatures, messagerie, notifications |
| 3. Événements et compétitions | Tournois, stages, camps de détection, calendrier, inscriptions, rapports |
| 4. Statistiques et performance | Dashboards individuel et collectif, export PDF et Excel |
| 5. Administration FEBBA | Validation des comptes, licences, modération, rapports, journal d'audit |

### 5.2. Cas d'utilisation

S'inscrire, se connecter, créer son profil, gérer son portfolio, rechercher des profils, filtrer les résultats, consulter les offres, publier une offre, postuler, créer un événement, s'inscrire à un événement, messagerie interne, consulter les statistiques, administrer la plateforme.

### 5.3. Droits par acteur

| Fonctionnalité | Visiteur | Joueur | Club | Entraîneur | Agent | FEBBA |
| --- | --- | --- | --- | --- | --- | --- |
| S'inscrire | Oui | — | — | — | — | — |
| Créer son profil | — | Oui | Oui | Oui | Oui | — |
| Gérer son portfolio | — | Oui | — | — | — | — |
| Rechercher des profils | — | — | Oui | Oui (ses joueurs, à confirmer) | Oui (après validation) | Oui |
| Consulter les offres | Aperçu | Oui | — | — | — | — |
| Publier une offre | — | — | Oui (compte validé) | — | — | — |
| Postuler à une offre | — | Oui | — | — | — | — |
| Créer un événement | — | — | Oui | Oui | — | Validation |
| S'inscrire à un événement | — | Oui | — | — | — | — |
| Messagerie | — | Oui | Oui | Oui | Oui | — |
| Statistiques | — | Les siennes | Joueurs de l'effectif | Ses joueurs | Ses joueurs | National |
| Administrer | — | — | — | — | — | Oui |

### 5.4. User stories prioritaires

| ID | Acteur | User story | Priorité |
| --- | --- | --- | --- |
| US-01 | Joueur | Créer mon profil avec statistiques et vidéos pour être visible des clubs | Haute |
| US-02 | Club | Rechercher des joueurs par poste et niveau | Haute |
| US-03 | Club | Publier une offre de recrutement | Haute |
| US-04 | Joueur | Postuler à une offre | Haute |
| US-05 | Joueur, Club | Échanger par messagerie sécurisée sans partager mes coordonnées | Haute |
| US-06 | FEBBA | Valider les comptes clubs, entraîneurs et agents | Haute |
| US-07 | Entraîneur | Organiser un stage de détection | Moyenne |
| US-08 | Joueur | Consulter l'évolution de mes statistiques | Moyenne |
| US-09 | FEBBA | Consulter un tableau de bord national | Moyenne |
| US-10 | Agent | Suivre les joueurs que je représente | Basse |
| US-11 | Parent | Donner, consulter et retirer mon consentement pour mon enfant mineur | Haute |

### 5.5. Interfaces par rôle

**Visiteur :** accueil, aperçu des offres, calendrier public, inscription (choix du rôle), connexion, mot de passe oublié, CGU et confidentialité.

**Communes à tous les comptes connectés :** tableau de bord, profil et paramètres (confidentialité, mot de passe, MFA, notifications), messagerie, notifications, calendrier et détail d'événement, demandes de lien en attente, export et suppression de mes données.

**Joueur :** profil (poste, taille, poids, niveau, club, licence), portfolio photos et vidéos, mes statistiques, offres et candidature, mes candidatures, mes inscriptions aux événements, mes tuteurs et consentement.

**Club :** profil du club, recherche de joueurs et résultats, fiche joueur, gestion des offres, candidatures reçues, effectif et équipes, création d'événements et inscrits, abonnement et paiement Mobile Money, statut de validation.

**Entraîneur :** profil et CV, mes joueurs suivis, création de stages et camps, rapports de détection, planification des séances et fiches tactiques (version 2).

**Agent :** profil professionnel et agrément, écran de validation, recherche de joueurs, portefeuille et mandats, statistiques de ses joueurs.

**Administrateur FEBBA :** tableau de bord national, file de validation des comptes, licences et homologation des clubs, gestion des utilisateurs, validation des événements, modération, rapports, journal d'audit, suivi des abonnements.

**Parent ou tuteur :** page de consentement (lien ou code), gestion et retrait du consentement, consultation des accès au profil de l'enfant.

### 5.6. Priorités du MVP

Inscription et connexion, profil joueur, recherche club, offres et candidatures, messagerie, validation FEBBA, consentement parental. Report en version 2 : statistiques détaillées, fiches tactiques, mandats d'agent, abonnement payant.

## 6. Besoins non fonctionnels et sécurité

La plateforme doit rester rapide en 3G et protéger en priorité les données des mineurs ; les exigences ci-dessous sont les critères de recette.

### 6.1. Exigences non fonctionnelles

| Catégorie | Exigence |
| --- | --- |
| Performance | Pages en moins de 3 s en 3G ; recherche multi-critères en moins de 2 s |
| Disponibilité | 99 % hors maintenance planifiée ; sauvegardes quotidiennes automatisées |
| Mobile-first | Interface pensée d'abord pour smartphone, PWA installable |
| Faible débit | Compression des médias, chargement progressif (lazy loading), mode dégradé sans vidéo, mode hors ligne partiel |
| Compatibilité | Chrome, Firefox, Opera Mini |
| Ergonomie | Interface en français, navigation simple |
| Scalabilité | De quelques centaines à plusieurs dizaines de milliers d'utilisateurs |
| Conformité | Droit burkinabè sur les données personnelles, protection renforcée des mineurs |

### 6.2. Authentification et mots de passe

- Jeton d'accès court (10 à 15 minutes) et jeton de rafraîchissement rotatif, en cookie `HttpOnly`, `Secure`, `SameSite` ; rien dans `localStorage`.
- Front et API sur deux sous-domaines d'un même domaine, avec protection CSRF.
- Mots de passe hachés avec **Argon2id** (environ 19 Mio de mémoire, 2 itérations, parallélisme 1, à mesurer sur le serveur pour viser 200 à 500 ms) ; repli BCrypt coût 12 ; `DelegatingPasswordEncoder` pour migrer plus tard.
- Longueur minimale de 10 caractères, refus des mots de passe compromis, limitation des tentatives, vérification de l'e-mail.
- MFA par application TOTP pour les administrateurs FEBBA et les clubs.

### 6.3. Autorisations

- RBAC par rôle, **plus** contrôle d'appartenance sur chaque ressource : je ne modifie que mon profil, un entraîneur ne voit que ses joueurs, un agent que son portefeuille. Tests dédiés contre les accès non autorisés (IDOR).
- DTO au lieu des entités JPA, pagination plafonnée.

### 6.4. Protection des mineurs

- Profil privé par défaut ; coordonnées, adresse précise et contacts des parents jamais exposés.
- Consentement parental vérifié (lien ou code envoyé au parent), enregistré avec date et version du texte, retirable.
- Les agents doivent être validés (FEBBA ou pièces justificatives) avant d'accéder aux profils de mineurs.
- Messagerie vers un mineur : message visible du tuteur ou approuvé par lui.
- Journal des accès aux profils de mineurs ; limites de débit sur la recherche contre le moissonnage.
- Suppression des métadonnées EXIF (position GPS) des photos et vidéos.

### 6.5. Données, API et paiement

- TLS 1.2 ou plus, HSTS ; chiffrement du stockage par l'hébergeur ; chiffrement AES-256 au niveau des colonnes pour les seules données très sensibles (téléphone du parent, éventuelles pièces d'identité), clés hors du dépôt.
- CORS en liste blanche, en-têtes de sécurité (CSP, `X-Content-Type-Options`), aucune trace d'erreur renvoyée au client, validation des entrées.
- Uploads : contrôle du type réel, taille maximale, envoi signé.
- WebSocket : authentification à la connexion, contrôle des abonnements par utilisateur.
- Paiement : signature du webhook CinetPay vérifiée, statut confirmé côté serveur, idempotence ; aucune donnée de carte stockée.
- Secrets en variables d'environnement, jamais dans le dépôt Git ; Dependabot et scan de secrets activés.
- Journal d'audit des actions d'administration ; aucune donnée personnelle dans les logs.
- Sauvegardes quotidiennes chiffrées, restauration testée ; audit de sécurité avant le lancement puis au moins chaque semestre (référence OWASP Top 10).

## 7. Architecture et stack technique, Docker, hébergement

La plateforme est un monolithe modulaire : un front Next.js et une API Java Spring Boot, avec PostgreSQL, déployés en conteneurs Docker sur un seul serveur au lancement.

### 7.1. Choix d'architecture

| Architecture | Avantages | Limites | Décision |
| --- | --- | --- | --- |
| Monolithique simple | Simplicité, démarrage rapide | Difficile à faire évoluer | Non retenue seule |
| Microservices | Scalabilité, indépendance des équipes | Complexité et coût opérationnels | Trop tôt |
| Modulaire en couches | Compromis simplicité et évolutivité | Conception initiale rigoureuse | **Retenue** |

Le back-end suit le schéma Controller, Service, Repository, avec un package par module fonctionnel (authentification, profils, recherche, communication, événements, statistiques, administration).

### 7.2. Stack retenue

| Composant | Choix | Remarque |
| --- | --- | --- |
| Front-end | Next.js (App Router), TypeScript, TailwindCSS, PWA | Rendu serveur pour les pages publiques, images optimisées, test en 3G |
| Back-end | Java 17, Spring Boot 3, Spring Security, Spring Data JPA | Une seule technologie back-end ; pas de Node.js/NestJS |
| API | REST, documentation OpenAPI (springdoc) | Client TypeScript généré pour le front |
| Base de données | PostgreSQL partout, migrations Flyway | H2 abandonné ; Testcontainers pour les tests |
| Recherche | Recherche plein texte PostgreSQL et `pg_trgm` | Elasticsearch ou Algolia seulement si le volume l'exige |
| Cache | Aucun au départ (Caffeine si besoin) | Redis quand la charge l'exige |
| Authentification | JWT court et jeton de rafraîchissement, Argon2id, TOTP | Voir section 6 |
| Temps réel | WebSocket avec STOMP (`@stomp/stompjs`, `spring-boot-starter-websocket`) | Broker en mémoire pour une instance ; messages persistés en base ; reconnexion automatique |
| Notifications | Web push de la PWA | Évite une connexion permanente |
| Médias | Cloudinary, envoi signé, vidéos limitées en durée et en poids | Alternative : liens YouTube ou Vimeo non répertoriés |
| Paiement | CinetPay (Orange Money, Moov Money, cartes) | Webhook signé, vérification serveur |
| CI/CD | GitHub Actions, Dependabot, Trivy | Tests et analyses à chaque commit |
| Supervision | Sentry, Spring Actuator et Micrometer, Uptime Kuma | Prometheus et Grafana en option |

### 7.3. Déploiement avec Docker

Un fichier `docker-compose.yml` décrit les services : **caddy** (reverse proxy, HTTPS automatique, seul service exposé sur les ports 80 et 443), **web** (Next.js en mode `standalone`), **api** (Spring Boot), **db** (PostgreSQL, sans port publié, volume persistant) et **uptime-kuma**.

- Dockerfiles multi-étapes, image d'exécution légère (JRE pour Java), exécution en utilisateur non-root, versions d'images épinglées.
- JVM avec `-XX:MaxRAMPercentage=75` pour respecter la limite mémoire du conteneur.
- Healthchecks et limites de ressources sur chaque service.
- Secrets dans un fichier `.env` hors du dépôt ou en secrets Docker, jamais dans les images.
- `pg_dump` quotidien, chiffré et envoyé hors du serveur, avec test de restauration.
- PostgreSQL dans le même Compose convient au MVP ; une base gérée est plus sûre ensuite.

### 7.4. Hébergement

Render et Railway n'ont pas de région africaine et sont écartés pour la production. Le choix recommandé est un serveur ou cloud en Europe (Paris) avec Cloudflare devant ; AWS Le Cap reste une option, mais la latence vers Ouagadougou doit être mesurée avant d'arbitrer, car elle n'est pas forcément meilleure. L'exigence de souveraineté des données est reformulée : les données seront hébergées hors du pays, avec chiffrement et contrat d'hébergement clair.

### 7.5. Intégrations

- Base de licences de la FEBBA (modalités à définir dans la convention-cadre)
- CinetPay pour les abonnements, Cloudinary pour les médias
- Service d'e-mail transactionnel pour la vérification des comptes et les consentements parentaux

## 8. Modélisation des données et relations

Le modèle s'appuie sur une classe mère Utilisateur et sur des associations explicites entre comptes ; UML décrit le comportement et la structure, MERISE la base relationnelle PostgreSQL.

### 8.1. Entités principales

| Entité | Rôle | Attributs clés |
| --- | --- | --- |
| Utilisateur (classe mère) | Compte de connexion | id, e-mail, mot de passe haché, rôle, statut, MFA |
| Joueur | Spécialisation | nom, prénom, date de naissance, poste, taille, poids, niveau, visibilité |
| Club | Spécialisation | nom de la structure, ville, installations, statut de validation |
| Entraîneur | Spécialisation | CV, formations, certifications, statut de validation |
| Agent | Spécialisation (à ajouter) | agrément, pays, statut de validation |
| Administrateur FEBBA | Spécialisation | niveau de droits |
| Tuteur | Responsable légal d'un mineur (à ajouter) | nom, contact, lien de parenté |
| Équipe | Catégorie d'un club (à ajouter) | nom, catégorie, saison |
| Offre (Annonce) | Offre de recrutement | poste recherché, description, date d'expiration |
| Événement | Tournoi, stage, camp | titre, type, dates, lieu, places |
| Message | Échange entre comptes | contenu, date d'envoi, expéditeur, destinataire |
| Statistique | Performance d'un joueur | match, date, indicateurs |
| Licence | Licence fédérale | numéro, saison, statut |

### 8.2. Associations et cardinalités

| Association | Cardinalité | Attributs de l'association |
| --- | --- | --- |
| Club publie Offre | Club 0,N ; Offre 1,1 | — |
| Joueur postule à Offre (Candidature) | Joueur 0,N ; Offre 0,N | date, statut |
| Club organise Événement | Club 0,N ; Événement 1,1 | — |
| Entraîneur organise Événement | Entraîneur 0,N ; Événement 0,N | — |
| Joueur participe à Événement (Participation) | 0,N des deux côtés | statut |
| Utilisateur envoie Message | Utilisateur 0,N ; Message 1,1 | — |
| Joueur est affilié à Club (Affiliation, avec Licence) | Joueur 0,1 actif ; Club 0,N | dates, numéro de licence, saison, statut |
| Joueur a pour Tuteur (Consentement) | Joueur 0,2 ; Tuteur 0,N | date, version du texte, statut |
| Entraîneur suit Joueur (Suivi) | 0,N des deux côtés | période, équipe, statut |
| Agent représente Joueur (Mandat) | Agent 0,N ; Joueur 0,1 actif | dates, exclusivité, statut |
| Club compte Équipe | Club 1,N ; Équipe 1,1 | — |
| Joueur appartient à Équipe | Joueur 0,N ; Équipe 0,N | saison |
| Administrateur valide Club, Entraîneur, Agent | Admin 0,N ; compte 0,1 | date, décision, motif |

Correction à porter dans les diagrammes précédents : le message est envoyé par tout type de compte (pas seulement le joueur), et la classe Agent, absente du diagramme de classes, doit y figurer.

### 8.3. Cohérence du modèle

Le modèle est en troisième forme normale : l'identifiant détermine tous les attributs de chaque entité, et les attributs des associations (statut d'une candidature, date d'un mandat) dépendent du couple d'entités concerné. Les diagrammes UML (cas d'utilisation, classes, séquence) et le MCD MERISE doivent être redessinés à partir de ces tables.

## 9. Organisation, méthode et planning

Le planning de référence dure 44 semaines (environ 10 mois), dont 8 semaines pour le cadrage, la conception et le déploiement ; la durée est à arbitrer (voir la question ouverte plus bas).

### 9.1. Gouvernance et équipe

| Rôle | Responsabilités | Compétences | Statut |
| --- | --- | --- | --- |
| Chef de projet | Pilotage, coordination, reporting | Gestion de projet, communication institutionnelle | Interne |
| Lead développeur | Architecture, revue de code | Java, Spring Boot, architecture logicielle | Externe |
| Développeur front-end | Interface Next.js et PWA | Next.js, TypeScript | Externe |
| Développeur back-end | API, base de données, sécurité | Java, Spring Boot, PostgreSQL | Externe |
| DevOps | Déploiement, Docker, supervision | Docker, CI/CD, sécurité | Externe |
| UI/UX designer | Maquettes, ergonomie mobile-first | Figma, design system | Externe |
| Référent FEBBA | Validation métier, données de licences | Basketball national | Interne (FEBBA) |

### 9.2. Méthode

Agile-Scrum, sprints de 2 semaines, revue de sprint avec le comité utilisateur, backlog priorisé MoSCoW (Must, Should, Could, Won't) pour cadrer le MVP. Choisie plutôt que la cascade, car le périmètre évoluera avec les retours de la phase pilote.

### 9.3. Phases et jalons

| Phase | Activités | Durée | Fin cumulée | Jalon |
| --- | --- | --- | --- | --- |
| 1 | Cadrage et validation | 2 semaines | Semaine 2 | Validation du projet |
| 2 | Conception détaillée | 4 semaines | Semaine 6 | Validation des spécifications |
| 3 | Développement du MVP | 28 semaines | Semaine 34 | MVP livré et testé |
| 4 | Tests et recette utilisateur | 8 semaines | Semaine 42 | Recette validée |
| 5 | Déploiement et lancement | 2 semaines, en parallèle de la phase 6 | Semaine 44 | Mise en ligne |
| 6 | Formation et accompagnement | 2 semaines, en parallèle de la phase 5 | Semaine 44 | Formation terminée |
| 7 | Maintenance et évolutions | Continue | — | Revue annuelle |

Contrainte vérifiée : cadrage (2) + conception (4) + déploiement (2) = 8 semaines. Durée totale hors maintenance : 2 + 4 + 28 + 8 + 2 = 44 semaines.

**Question ouverte :** la présentation « État réel » parle d'un projet d'un mois (4 sprints d'une semaine), ce qui n'est pas compatible avec ce périmètre. Il faut trancher entre ce planning de 44 semaines et un périmètre réduit (MVP de la section 5.6) livrable plus vite, puis aligner toutes les présentations.

## 10. Budget et financement

La première année coûte 43 – 69 M FCFA et le financement mobilisable est de 45 – 75 M FCFA ; ensuite, les coûts récurrents de 13 – 22 M FCFA par an dépassent les abonnements estimés.

### 10.1. Coûts (FCFA)

| Poste | Détail | Estimation |
| --- | --- | --- |
| Conception | UX/UI, maquettes, wireframes | 3 000 000 – 5 000 000 |
| Développement front-end | Next.js, PWA | 8 000 000 – 12 000 000 |
| Développement back-end | API Spring Boot, base de données, authentification | 10 000 000 – 15 000 000 |
| Intégration | APIs externes, tests | 4 000 000 – 6 000 000 |
| **Sous-total développement** |  | **25 000 000 – 38 000 000** |
| Infrastructure (par an) | Hébergement, CDN, services tiers, SSL, domaines | 4 000 000 – 8 000 000 |
| Déploiement et formation | Ateliers, guides, support, campagnes de sensibilisation | 5 000 000 – 9 000 000 |
| Maintenance (par an) | Support, évolutions, sécurité et conformité | 9 000 000 – 14 000 000 |
| **Total première année** |  | **43 000 000 – 69 000 000** |

Vérification : bornes basses 25 + 4 + 5 + 9 = 43 ; bornes hautes 38 + 8 + 9 + 14 = 69.

**À réviser :** ces chiffres datent d'avant la simplification de la pile (recherche PostgreSQL au lieu d'Algolia ou Elasticsearch, pas de Redis au départ), qui peut réduire les services tiers. Les commissions de l'agrégateur de paiement (CinetPay) et les audits de sécurité avant lancement ne sont pas chiffrés séparément.

### 10.2. Sources de financement, première année (FCFA)

| Source | Nature | Estimation |
| --- | --- | --- |
| Subventions publiques | Ministère des Sports, fonds de développement du sport (ponctuel) | 20 000 000 – 30 000 000 |
| Partenariat FEBBA | Contribution de la fédération (ponctuel) | 10 000 000 – 15 000 000 |
| Sponsoring privé | Marques, équipementiers (ponctuel) | 10 000 000 – 20 000 000 |
| Abonnements clubs | Récurrent, revenus de la première année | 5 000 000 – 10 000 000 |
| **Total** |  | **45 000 000 – 75 000 000** |

### 10.3. Viabilitè après la première année

Infrastructure (4 – 8 M) et maintenance (9 – 14 M) représentent 13 – 22 M FCFA par an, contre 5 – 10 M d'abonnements : le déficit annuel estimé est de 3 – 17 M FCFA, à couvrir par le renouvellement du sponsoring et des subventions ou par plus d'abonnés. Une projection du nombre de clubs payants nécessaires reste à produire.

## 11. Analyse des risques et plan de réduction

Quatre risques sont critiques : l'adoption en zone rurale, la fuite de données de mineurs, le retard de validation FEBBA et la pérennité financière.

### 11.1. Registre des risques

| Type | Risque | Probabilité | Impact |
| --- | --- | --- | --- |
| Technique | Faible adoption due à la connexion en zone rurale | Élevée | Élevé |
| Technique | Perte ou vol de données personnelles, notamment de mineurs | Moyenne | Élevé |
| Humain | Réticence des clubs traditionnels à digitaliser leurs pratiques | Élevée | Moyen |
| Humain | Manque de compétences numériques chez certains utilisateurs | Moyenne | Moyen |
| Projet | Retard de validation par la FEBBA | Moyenne | Élevé |
| Projet | Dépassement budgétaire ou de délai (planning hétérogène entre documents, backend à terminer) | Moyenne | Élevé |
| Projet | Difficulté à pérenniser le modèle économique après la première année | Moyenne | Élevé |
| Sécurité | Accès non autorisé à des profils de mineurs par un compte agent non validé | Moyenne | Élevé |

### 11.2. Plan d'action (PARD)

| Risque critique | Action de réduction | Responsable |
| --- | --- | --- |
| Faible adoption | Mobile-first, mode hors ligne partiel, compression des médias, lazy loading, tests en 3G simulée | Équipe technique |
| Perte de données de mineurs | Consentement parental, profils privés par défaut, chiffrement ciblé, MFA, journal d'accès, audits | Chef de projet et responsable sécurité |
| Retard FEBBA | Convention-cadre signée en amont, référent FEBBA permanent au comité de pilotage | Comité de pilotage |
| Pérennité financière | Diversifier les revenus dès la phase pilote, suivi mensuel des indicateurs, projection des abonnés | Chef de projet |
| Accès non autorisé aux mineurs | Validation obligatoire des agents, limites de débit sur la recherche, tests d'autorisation | Équipe technique |

## 12. Lancement, maintenance et évolutions

Le lancement commence par une phase pilote à Ouagadougou et Bobo-Dioulasso avec 5 clubs et 50 joueurs, avant l'ouverture progressive au reste du pays.

### 12.1. Lancement

1. **Phase pilote :** 2 régions (Ouagadougou, Bobo-Dioulasso), 5 clubs pilotes, 50 joueurs pilotes ; ajustements sur les retours.
2. **Lancement progressif :** ouverture aux autres régions, intégration des licences avec la FEBBA, sensibilisation dans les lycées, clubs amateurs et académies.
3. **Communication :** réseaux sociaux, presse sportive, partenariats médias (RTB, radios locales), événements de lancement (matchs de gala, showcases).

### 12.2. Maintenance

- Support utilisateur par ticket, chat et téléphone ; correctifs selon un accord de niveau de service à trois niveaux de criticité
- Sauvegardes quotidiennes chiffrées et test de restauration
- Supervision : Sentry (erreurs), Spring Actuator avec Micrometer (métriques, accès interne), Uptime Kuma (disponibilité et alertes) ; Prometheus et Grafana si besoin
- Mises à jour de sécurité, Dependabot, audits au moins semestriels

### 12.3. Évolutions prévues (phases suivantes)

- Streaming de matchs en direct
- Analyse vidéo assistée par intelligence artificielle
- Application mobile native iOS et Android
- Recommandations par apprentissage automatique
- Marketplace pour équipementiers
- Formation en ligne pour joueurs et entraîneurs
- Fiches tactiques et planification des séances pour les entraîneurs, mandats d'agent, statistiques avancées

## 13. Glossaire et annexes

### 13.1. Glossaire

| Terme | Définition |
| --- | --- |
| FEBBA | Fédération Burkinabè de Basketball |
| PWA | Progressive Web App : site installable, partiellement utilisable hors ligne |
| MVP | Minimum Viable Product : première version utilisable |
| RBAC | Contrôle d'accès fondé sur les rôles |
| IDOR | Accès à la ressource d'un autre utilisateur faute de contrôle d'appartenance |
| JWT | JSON Web Token : jeton d'authentification signé |
| MFA, TOTP | Authentification à plusieurs facteurs ; code temporaire généré par une application |
| Argon2id | Algorithme de hachage de mots de passe |
| AES-256 | Chiffrement symétrique à clé de 256 bits |
| WebSocket, STOMP | Canal bidirectionnel persistant ; protocole de messagerie au-dessus |
| CSRF | Falsification de requête inter-sites |
| EXIF | Métadonnées d'une image, dont la position GPS |
| MCD | Modèle Conceptuel de Données (MERISE) |
| UML | Langage de modélisation unifié |
| MoSCoW | Méthode de priorisation : Must, Should, Could, Won't |
| CDN | Réseau de diffusion de contenu |
| Mobile Money | Paiement par portefeuille mobile (Orange Money, Moov Money) |
| CinetPay | Agrégateur de paiement utilisé pour les abonnements |
| FCFA | Franc CFA |
| Docker, Compose | Conteneurs et description multi-services du déploiement |
| PARD | Plan d'Action de Réduction des Risques |

### 13.2. Annexes à produire

- Annexe A : questionnaires d'enquête auprès des joueurs et clubs
- Annexe B : comptes rendus d'entretiens avec la FEBBA, les clubs et les entraîneurs
- Annexe C : maquettes et diagrammes à jour (cas d'utilisation, classes, séquence, MCD, déploiement)
- Annexe D : veille documentaire sur les plateformes concurrentes
- Annexe E : `docker-compose.yml` et Dockerfiles du projet
- Annexe F : projection du nombre de clubs abonnés nécessaires
