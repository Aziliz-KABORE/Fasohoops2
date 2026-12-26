# Seeds de Test — FasoHoops.BF

Ce guide explique comment peupler un environnement de développement ou une branche de test avec un jeu de données réalistes et idempotents, sans contaminer les données réelles de production.

## 1. Activation automatique en développement (`TestSeedRunner`)

La classe [TestSeedRunner.java](file:///c:/dev/Fasohoops2/backend/src/main/java/bf/fasohoops/api/seed/TestSeedRunner.java) est activée **uniquement** lorsque :
- le profil Spring `dev` est actif (`app.seed.enabled: true` dans `application-dev.yml`), **ou**
- la variable d'environnement `APP_SEED_ENABLED=true` est explicitement définie.

> En profil `prod`, `app.seed.enabled` vaut `false` par défaut pour ne jamais afficher de fausses données aux utilisateurs réels.

### Comptes de test créés automatiquement (mot de passe : `FasoHoops!Test2026`)

| Rôle | E-mail | Statut FEBBA | Contenu associé |
| --- | --- | --- | --- |
| Joueur Élite (`PLAYER`) | `joueur.elite@seed.fasohoops.bf` | `NOT_APPLICABLE` | Fiche complète (`198 cm`, `PRO`), 2 exploits, 2 médias portfolio, candidature, fil de discussion |
| Joueur Mineur (`PLAYER`) | `joueur.u18@seed.fasohoops.bf` | `NOT_APPLICABLE` | Mineur 16 ans avec lien + consentement tuteur actif |
| Club validé (`CLUB`) | `club.douanes@seed.fasohoops.bf` | `APPROVED` | 2 offres de recrutement, 2 événements publics, 2 joueurs dans l'effectif, MFA à configurer au 1er login |
| Club en attente (`CLUB`) | `club.pending@seed.fasohoops.bf` | `PENDING` | Test des restrictions `PENDING` (offres bloquées) |
| Entraîneur (`COACH`) | `coach.sawadogo@seed.fasohoops.bf` | `APPROVED` | Diplôme `FIBA Niveau 2`, 9 ans d'expérience, 1 exploit |
| Agent (`AGENT`) | `agent.bere@seed.fasohoops.bf` | `APPROVED` | Agence `Faso Hoops Management`, licence `AGT-FEBBA-2026-01` |
| Tuteur légal (`GUARDIAN`) | `tuteur.diallo@seed.fasohoops.bf` | `NOT_APPLICABLE` | Consentement `GRANTED` lié à `joueur.u18@seed.fasohoops.bf` |

## 2. Exécution SQL directe sur une branche Neon de test

Pour tester sans démarrer Spring en profil `dev`, créez une branche de test dans Neon (ou utilisez votre base locale Docker) et exécutez `backend/scripts/seed-test-data.sql` dans le **SQL Editor** de Neon.

> Pour les tests de connexion directe par mot de passe sur une base de test, préférez démarrer le backend une fois avec `APP_SEED_ENABLED=true` : `TestSeedRunner` chiffre alors les mots de passe avec `Argon2PasswordEncoder`.
