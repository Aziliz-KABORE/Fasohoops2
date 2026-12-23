# Plan détaillé d’implémentation du backend FasoHoops.BF

**Périmètre :** backend Spring Boot et ses intégrations frontend nécessaires aux verticales fonctionnelles.
**Références :** [Cahier des charges](docs/Cahier%20des%20charges%20%E2%80%94%20FasoHoops.BF.md), [exigences backend](docs/backend-requirements.md), [roadmap](docs/implementation-roadmap.md), [progression](docs/PROGRESS.md).

Ce plan décrit le travail à venir ; il ne marque aucune étape comme terminée. L’architecture cible reste un monolithe modulaire en couches (API REST, services, accès aux données), avec Java 17, Spring Boot 4.0.11, PostgreSQL et Flyway. Le cahier des charges d’origine indiquait Spring Boot 3 ; le passage à Boot 4 est un écart technique explicitement décidé dans ADR-004.

## Règles communes de livraison

Chaque sous-étape fonctionnelle se livre comme une verticale complète, avec migration, persistance, API, autorisations, contrat, tests backend et intégration frontend. Un mock MSW ou une garde frontend ne compte jamais comme une autorisation ni comme une intégration réelle.

Pour chaque étape :

1. Confirmer les règles produit et les cas d’accès avant d’écrire les endpoints ; relever les décisions encore ouvertes dans `docs/product-decisions.md`.
2. Définir ou mettre à jour le contrat API versionné avant l’implémentation : chemins `/api/v1`, payloads, codes d’erreur, pagination et exigences d’autorisation. Mettre à jour `/v3/api-docs`, les types frontend et les handlers MSW concernés.
3. Ajouter les migrations Flyway ; ne jamais utiliser `ddl-auto=update` en production.
4. Implémenter contrôleur, validation, service, persistance, DTO dédiés et règles de sécurité. Les listes doivent plafonner `size` et autoriser explicitement les tris/filtres.
5. Écrire des tests unitaires, tests API et tests d’intégration PostgreSQL/Testcontainers couvrant succès, validation, authentification, autorisation, erreurs et cas de concurrence ou de rejeu selon le domaine.
6. Intégrer la vraie API au frontend dans le même jalon ; garder les mocks pour les tests explicitement prévus et lancer au moins un parcours E2E contre le backend réel pour les parcours utilisateur principaux.
7. Après l’étape, relire les migrations et le diff, vérifier l’OpenAPI généré, lancer `cd backend && ./mvnw -B clean verify`, les contrôles frontend pertinents, `git diff --check`, les scans CI ; enregistrer commande, date et résultat dans `docs/PROGRESS.md`.
8. Faire une revue de sécurité et produit, résoudre les conversations de PR, merger uniquement après checks requis réussis, puis vérifier les migrations et parcours sur l’environnement suivant.

**Critère de sortie générique :** code, schéma, contrat, tests, frontend consommateur, documentation et preuve CI sont cohérents ; aucun contrôle obligatoire n’est ignoré ou en attente. Ne pas cocher un statut `✅ verified` sans sortie de commande conservée.

## Étape 0 — Clôturer la stabilisation actuelle (A1)

### 0.1 CI et sécurité des dépendances

- Finaliser et intégrer les reprises sur erreurs temporaires Maven Central et NVD.
- Vérifier le run complet des jobs frontend, backend/Testcontainers, OWASP Dependency Check et Docker/Trivy sur le commit courant.
- Examiner et traiter les vulnérabilités restantes plutôt que d’abaisser les seuils de scan.
- Confirmer que le secret `NVD_API_KEY` est disponible pour les workflows concernés, sans jamais l’imprimer dans les logs.

### 0.2 Backend et documentation de reprise

- Rejouer `./mvnw -B clean verify` dans un environnement avec Docker disponible.
- Vérifier les migrations V1/V2 sur une base PostgreSQL vide et valider le schéma après migration.
- Aligner `backend/README.md` sur le contenu réellement présent (le README décrit encore des modules non implémentés).
- Conserver l’OpenAPI JSON sans Swagger UI, désactivé en production par défaut.
- Faire la revue indépendante A1 et consigner les preuves à jour.

### Tests et critères de validation

- CI verte sur la tête de branche, y compris intégrations Testcontainers, OWASP et Trivy.
- Aucun problème de sécurité critique ou élevé laissé sans décision documentée.
- Démarrage local reproductible avec Compose et endpoint `/actuator/health` sain.
- A1 est déclarée terminée dans `docs/PROGRESS.md` avec preuves datées.
- **Gate :** ne pas démarrer l’étape 1/A2 avant l’accord explicite du propriétaire, conformément à `docs/PROGRESS.md`.

## Étape 1 — Compléter l’identité et durcir l’authentification (A2)

### 1.1 Protection contre les abus

- Ajouter des limites de débit séparées pour inscription, connexion, refresh et récupération de compte. **État local :** limites fixes par fenêtre de 15 minutes sur register (5), login (10) et refresh (30); compteur actuellement mémoire par instance.
- Définir le traitement derrière proxy : liste exacte des IP de proxies de confiance via `TRUSTED_PROXY_ADDRESSES`, rejet/ignorance des en-têtes IP non fiables, aucun usage aveugle de `X-Forwarded-For`. Le proxy doit nettoyer/ajouter l’en-tête; l’adresse directe doit être une entrée exacte de la liste.
- Ajouter un délai progressif après échecs d’authentification et une politique de réponse qui ne révèle pas si un compte existe.
- Éviter le verrouillage permanent exploitable pour déni de service ; définir observation, seuils et procédure de déblocage.

**Limite connue :** le compteur en mémoire ne partage pas son état entre instances et se réinitialise au redémarrage. Remplacer par un stockage partagé avant toute configuration multi-instance; ajouter des tests sur l’intégration du filtre à la chaîne HTTP et l’expiration de fenêtre.

### 1.2 Cycle de vie du compte

- **Décision appliquée :** `PENDING` peut ouvrir une session de compte; le JWT porte le statut et l’autorité `ACCOUNT_APPROVED` n’est accordée qu’à `APPROVED`. `REJECTED` ne peut pas se connecter ni renouveler une session. Les opérations métier devront imposer cette autorité côté serveur; les access tokens déjà émis restent valides au plus pendant leur TTL (15 min).
- Ajouter vérification d’adresse e-mail et renvoi/expiration des jetons à usage unique.
- Ajouter récupération et changement de mot de passe avec invalidation des sessions de refresh concernées.
- Décider et implémenter le contrôle des mots de passe compromis prévu par le cahier.
- Ajouter MFA TOTP obligatoire pour les rôles administrateur FEBBA et club, avec enrôlement, révocation et codes de secours.
- Définir la révocation des sessions après logout, changement de mot de passe, suspension ou changement de rôle ; préciser la fenêtre résiduelle d’un access token déjà émis.
- Prévoir la purge contrôlée des refresh tokens expirés/révoqués et l’audit des événements d’identité sans secrets ni mots de passe.

### Tests et critères de validation

- Tests de limites sous seuil, au seuil et après expiration ; tests d’IP spoofée et d’IP relayée via proxy fiable.
- Tests d’e-mail expiré, réutilisé, invalide et déjà vérifié ; aucun jeton brut persisté ou journalisé.
- Tests MFA de succès, échec, rejeu et révocation ; endpoints privilégiés refusés sans second facteur.
- Tests des statuts de compte et d’invalidation/révocation de sessions.
- Tous les endpoints gardent CSRF/Origin requis pour les cookies ; aucun token d’accès dans cookie ou `localStorage`.
- Parcours frontend réel inscription/vérification, connexion, MFA, refresh et logout testés.

## Étape 2 — Modèle commun, confidentialité et consentement des tuteurs

### 2.1 Modèle et conventions transverses

- Définir le modèle relationnel détaillé : compte, profils par rôle, rôles/statuts, audit, relations et suppression/anonymisation.
- Définir identifiants, contraintes d’unicité, historique et stratégie d’archivage ; créer migrations Flyway réversibles dans la mesure possible.
- Fixer les DTO d’entrée/sortie : aucune entité persistée directement exposée, dates UTC, champs minimaux et erreurs uniformes.
- Ajouter pagination bornée et listes blanches de filtres/tri réutilisables, sans permettre de noms de colonnes fournis librement.
- Définir rétention, accès, export et suppression des données personnelles avec revue juridique/protection des données.

### 2.2 Consentement parental et protection des mineurs

- Implémenter comptes tuteur et lien joueur-tuteur (un joueur peut avoir jusqu’à deux tuteurs selon le cahier).
- Créer invitation à jeton aléatoire à usage unique, courte durée ; transmettre le jeton dans le corps d’une requête POST, jamais dans l’URL.
- Enregistrer version du texte, date, état, auteur de l’action et retrait du consentement.
- Définir les règles serveur de visibilité de profil/contact selon consentement, rôle, validation et lien autorisé.
- Ne jamais exposer l’e-mail, téléphone, adresse précise ou date de naissance complète dans un DTO public ; exposer un indicateur serveur `contactVisible` et une tranche d’âge si nécessaire.
- Ajouter journal d’accès aux profils mineurs et règles de consultation/messagerie avec tuteur.

### Tests et critères de validation

- Tests d’expiration, usage unique, rejeu, révocation, consentement absent/accordé/retiré, ainsi que des limites de cardinalité parent-enfant.
- Tests négatifs prouvant qu’aucune réponse publique ou non autorisée ne contient de contact privé, date de naissance complète ou métadonnée interdite.
- Tests d’accès 401/403 et cas autorisés sur chaque nouvel endpoint ; tests IDOR entre familles/comptes.
- Migration complète sur DB vide et upgrade depuis le schéma déjà livré avec PostgreSQL/Testcontainers.
- **Critère bloquant :** aucune fonctionnalité d’annuaire public mineur ne sort avant réussite des tests de confidentialité et consentement.

## Étape 3 — Profils joueurs, portfolio et recherche (MVP prioritaire)

### 3.1 Profil joueur

- Ajouter création, lecture et mise à jour de profil joueur : poste, taille, niveau, ville, catégorie d’âge, objectifs, club/licence si applicable.
- Ajouter endpoints `/api/v1/players/me`, `/api/v1/players/{id}` et `GET /api/v1/players` selon `docs/backend-requirements.md`.
- Restreindre les mises à jour au propriétaire et aux opérations FEBBA prévues ; vérifier le lien entre compte et ressource.
- Séparer les vues publique, propriétaire, tuteur autorisé et recruteur validé avec DTOs différents ou projections explicites.

### 3.2 Portfolio et recherche

- Intégrer Cloudinary par envoi signé, validation du type réel, taille et durée vidéo, contrôle de propriété et suppression.
- Supprimer les métadonnées EXIF/GPS avant publication ou établir une preuve que le fournisseur les retire.
- Implémenter filtres autorisés (poste, niveau, ville, texte ; âge sous forme de tranche), pagination plafonnée et recherche PostgreSQL/`pg_trgm`.
- Exclure tout champ personnel non autorisé des index, réponses, logs et exports.

### Tests et critères de validation

- Tests de validation de profil, transitions de visibilité, contrôle d’appartenance et cas IDOR.
- Tests de non-fuite mineur pour chaque variante de réponse et rôle, y compris exports et recherche.
- Tests d’upload type MIME réel, taille, format malveillant, URL signée expirée et suppression média.
- Tests des filtres et tris allowlistés, taille de page maximale, requête vide et résultats paginés.
- Test d’intégration de recherche sur jeu représentatif ; mesurer la cible du cahier (recherche en moins de 2 s) et enregistrer le protocole.
- E2E réel : joueur crée son profil, tuteur gère le consentement, recruteur autorisé trouve et consulte une fiche avec les champs autorisés.

## Étape 4 — Clubs, entraîneurs, agents et validation FEBBA

### 4.1 Profils et rattachements

- Créer profils club, entraîneur et agent, pièces/attributs de validation nécessaires et statut de vérification.
- Créer équipes par catégorie/saison, relations joueur-équipe et affiliations joueur-club avec historique et numéro de licence.
- Créer relations joueur-entraîneur (suivi) et joueur-agent (mandat accepté), avec périodes, statut et règles d’exclusivité prévues.
- Ajouter restrictions d’accès aux rosters et dossiers selon relation active.

### 4.2 Administration FEBBA

- Ajouter file de validations et actions approuver/rejeter avec motif, validateur et date.
- Ajouter gestion des licences/homologations selon le périmètre et les données que la FEBBA est autorisée à fournir.
- Ajouter journal d’audit append-only pour validations, modifications de rôle, modération et accès sensibles.
- Définir MFA et accès privilégié en cohérence avec l’étape 1.

### Tests et critères de validation

- Matrice rôle × opération × ressource : club propriétaire, autre club, joueur affilié/non affilié, coach suivi/non suivi, agent mandaté/non mandaté, admin.
- Tests IDOR, accès horizontal/vertical, changement de statut et appels concurrents de validation.
- Un club `PENDING` ne peut créer ni offre ni événement ; un agent non validé ne peut consulter les profils mineurs protégés.
- Toute décision admin conserve acteur/date/motif et n’est pas modifiable via endpoints ordinaires.
- E2E réel validation FEBBA puis création de profil/équipe par le club validé.

## Étape 5 — Recrutement : offres et candidatures

### 5.1 Offres

- CRUD d’offres avec poste recherché, description, critères, dates et états (brouillon/publiée/fermée/expirée).
- Autoriser publication et modification uniquement au club validé propriétaire ; exposer les offres publiques suivant les décisions produit.
- Filtrer/paginer les offres et définir les règles d’expiration et de modération.

### 5.2 Candidatures

- Permettre à un joueur de postuler ; assurer idempotence fonctionnelle (pas de doublon joueur/offre).
- Ajouter liste personnelle, liste du club concerné, transitions de statut et notifications associées.
- Restreindre les données des candidats au club propriétaire et au joueur concerné ; appliquer les règles mineurs/tuteurs.

### Tests et critères de validation

- Tests des transitions autorisées/interdites, dates, doublons, concurrence et fermeture d’offre.
- Tests 401/403/404 et IDOR sur les offres et candidatures d’autres clubs/joueurs.
- Vérifier qu’un club non validé ne peut publier et qu’un joueur ne voit pas les informations privées d’autres candidats.
- E2E réel : club publie, joueur postule, club traite la candidature, les deux voient uniquement leur état autorisé.

## Étape 6 — Événements, stages et inscriptions

### 6.1 Fonctionnalités

- CRUD événements (tournoi, stage, camp) avec lieu, dates, capacité, organisateur, visibilité et statut.
- Autoriser clubs validés et entraîneurs selon la matrice du cahier ; prévoir validation FEBBA lorsqu’exigée.
- Ajouter inscription/désinscription joueur, gestion de capacité, liste d’inscrits protégée et rapports de présence.
- Prévoir les règles relatives aux mineurs, accord du tuteur et contacts non exposés.

### Tests et critères de validation

- Tests capacité/concurrence (pas de dépassement), périodes invalides, doublons d’inscription et annulation.
- Tests d’autorisation organisateur/participant/admin, événements privés et informations personnelles.
- E2E réel création, validation si nécessaire, inscription et consultation de la liste avec droits adéquats.

## Étape 7 — Messagerie et notifications

### 7.1 Messagerie sécurisée

- Créer conversations, participants, messages persistés et indicateurs de lecture ; seules les personnes membres accèdent à la conversation.
- Ajouter notifications liées aux candidatures, événements, validations et messages.
- Ajouter WebSocket/STOMP seulement après définition du modèle d’autorisation : authentifier à la connexion, autoriser chaque destination et abonnement, expirer/révoquer la session.
- Pour une conversation avec un mineur, appliquer la visibilité ou l’approbation du tuteur spécifiée au cahier.

### 7.2 Notifications

- Définir préférences, lecture/non-lue, déduplication, rétention et canaux.
- Ajouter web push si retenu ; protéger les subscriptions et ne jamais envoyer de contenu sensible dans les payloads push.

### Tests et critères de validation

- Tests IDOR sur conversations, messages, membres et abonnements WebSocket ; session expirée/refusée.
- Tests anti-spam/debit, taille des messages, ordre, duplications et reconnexion.
- Tests mineurs/tuteurs sur envoi, réception, accès et notifications ; aucun contact direct exposé.
- E2E réel de messagerie entre membres autorisés et vérification qu’un tiers ne peut ni lire ni s’abonner.

## Étape 8 — Statistiques et rapports

### 8.1 Statistiques

- Définir les indicateurs exacts et leur source de vérité avec FEBBA et les rôles concernés.
- Construire les vues individuelles, effectif club, joueurs suivis et vue nationale avec agrégation côté serveur.
- Appliquer les mêmes contrôles d’appartenance et de confidentialité mineurs aux agrégats.

### 8.2 Export

- Ajouter export PDF/Excel uniquement pour les rôles et périmètres autorisés, avec plafonds et audit.
- Exclure champs privés/minimisés et éviter les fichiers publiquement accessibles par URL persistante.

### Tests et critères de validation

- Tests de cohérence des agrégats, périodes, données vides et permissions.
- Tests qu’aucun export ne révèle un profil ou contact hors périmètre.
- Vérifier coût des requêtes et limites d’export sur un volume représentatif.
- E2E réel des tableaux de bord par rôle et téléchargement contrôlé.

## Étape 9 — Abonnements et paiements CinetPay

Le cahier inclut les abonnements clubs, mais reporte le paiement payant en version 2 dans sa section priorités MVP. À planifier après arbitrage produit du périmètre de lancement.

### 9.1 Abonnements et transactions

- Définir plans, prix en XOF, durée, renouvellement, statut et droits correspondants.
- Ajouter initiation de paiement avec `Idempotency-Key`, enregistrement serveur de montant/devise/compte/plan et état initial.
- Rediriger vers CinetPay sans collecter d’OTP ni stocker de données carte.
- Ajouter vérification cryptographique du webhook, confirmation serveur du statut/montant/devise/transaction et traitement idempotent des rejeux.
- Ajouter endpoints de statut/reçu ; le retour navigateur ne doit jamais confirmer un paiement.
- Définir remboursement, expiration, échec, rapprochement et procédure manuelle de support.

### Tests et critères de validation

- Tests unitaires de signature, mauvais secret, payload altéré, mauvais montant/devise, doublon, rejeu et ordre d’événements.
- Tests d’intégration avec sandbox/mock fournisseur, jamais avec une transaction réelle en CI.
- Tests qu’un retour navigateur falsifié ne donne aucun abonnement actif.
- E2E sandbox de bout en bout et rapprochement du statut confirmé côté serveur.
- Revue sécurité et finance avant activation en production.

## Étape 10 — Production, exploitation et conformité

### 10.1 Réseau et configuration

- Ajouter le déploiement cible avec reverse proxy (Caddy/nginx), TLS 1.2+, HSTS et en-têtes de sécurité (CSP, `X-Content-Type-Options`, politique de référent).
- Exposer uniquement le proxy ; API, PostgreSQL et port management restent privés. En production, imposer les origines CORS exactes ; ne pas conserver les valeurs localhost par défaut.
- Vérifier secrets hors Git/images, rotation, permissions minimales et configuration fail-closed.
- Vérifier que la configuration Prometheus dispose de la dépendance/exporter requis avant d’exposer cet endpoint.

### 10.2 Données et observabilité

- Mettre en place sauvegardes PostgreSQL quotidiennes chiffrées, stockage hors hôte, rétention, alertes et tests réguliers de restauration.
- Logs structurés sans mots de passe, tokens, coordonnées privées ni données de mineurs ; conserver trace d’audit séparée.
- Configurer Sentry/Actuator/Micrometer/Uptime, alertes, seuils et runbooks d’incident.
- Évaluer chiffrement de colonnes pour contacts tuteur/pièces d’identité, avec gestion et rotation de clés externes.
- Mesurer capacité, latence API et parcours recherche sur réseau/volume réaliste ; établir preuves de disponibilité.

### Tests et critères de validation

- Smoke tests sur staging : health, migrations, inscription/login, CORS, cookies Secure, CSRF, OpenAPI désactivé ou contrôlé.
- Scan SAST/SCA/image/secrets sans faille critique ou élevée non traitée ; revue manuelle OWASP.
- Restaurer une sauvegarde sur environnement isolé et comparer données/intégrité ; conserver la preuve et la durée de reprise.
- Vérifier TLS, HSTS, en-têtes, ports exposés, rotation des secrets et isolation des métriques.
- Documenter rollback applicatif et DB, gestion incident, restauration, contacts et responsabilités.
- Critères de lancement du cahier atteints : objectif de disponibilité défini/mesuré, plan de support, procédure de sauvegarde testée et revue de sécurité préalable.

## Étape 11 — Recette, pilote FEBBA et mise en production progressive

### 11.1 Recette

- Faire valider les règles de rôles, de visibilité, licences, consentement, modération et paiement par FEBBA et les représentants utilisateurs.
- Vérifier tous les parcours prioritaires de bout en bout avec comptes et données de recette clairement identifiés.
- Compléter tests d’accessibilité et petits écrans côté frontend, ainsi que tests de réseau lent ; s’assurer que ces contrôles ne stockent pas les réponses privées hors-ligne.

### 11.2 Pilote

- Préparer migration/seed des données pilotes, comptes support, procédure incident et consentements requis.
- Lancer progressivement le pilote Ouagadougou/Bobo-Dioulasso avec le volume convenu ; surveiller erreurs, latence, abus et retours.
- Corriger les écarts, refaire les tests de régression et obtenir l’accord de lancement.

### Critères finaux d’acceptation

- Toutes les user stories MVP priorisées dans le cahier disposent d’un backend opérationnel, autorisé, documenté et testé ; les items explicitement V2 sont identifiés comme tels.
- Aucun endpoint ne repose sur une seule protection frontend ; matrice 401/403/succès et tests IDOR présents.
- Aucune donnée protégée de mineur ne fuit par API, recherche, média, messagerie, statistiques, export ou logs.
- Toutes les migrations sont appliquées et vérifiées en staging ; sauvegarde restaurée ; rollback documenté.
- CI complète verte, scans passés ou risques formellement arbitrés, revue sécurité indépendante et validation fonctionnelle FEBBA consignées.

## Ordre de priorité recommandé

1. Étape 0 : clôturer A1. L’étape A2 peut être travaillée avant la clôture uniquement sur accord explicite du propriétaire, consigné dans `docs/PROGRESS.md` (accord reçu le 2026-12-20 pour les corrections demandées).
2. Étape 1 : finir l’identité et la prévention des abus.
3. Étape 2 : mettre en place privacy/consentement avant d’ouvrir des profils de joueurs mineurs.
4. Étapes 3 et 4 : joueurs, validation FEBBA, clubs/équipes et relations d’accès.
5. Étape 5 : offres et candidatures (parcours recrutement prioritaire).
6. Étapes 6 et 7 : événements, messagerie et notifications.
7. Étape 10 en continu avant la première staging ; étapes 8 et 9 selon décisions de priorité, l’abonnement payant étant reporté en V2 dans le cahier actuel.
8. Étape 11 : recette et pilote seulement lorsque les critères de sécurité et d’exploitation sont satisfaits.

## Décisions à confirmer avant les étapes concernées

- Règles produit exactes pour connexion des comptes `PENDING`/`REJECTED` et pour l’activation après validation FEBBA.
- Prestataire et processus de vérification e-mail, récupération de compte, mots de passe compromis et MFA.
- Données joueurs réellement publiques, définition des tranches d’âge, consentement multi-tuteurs et politique de retrait.
- Données et règles FEBBA disponibles pour les licences et homologations.
- Règles de modération, liens clubs-joueurs/entraîneurs/agents et accès à la messagerie des mineurs.
- Périmètre MVP effectif des abonnements/paiements, qui est inclus dans le périmètre général mais reporté en V2 dans la priorité MVP.
- Fournisseur d’hébergement, région, rétention et localisation des sauvegardes, objectifs RPO/RTO.
