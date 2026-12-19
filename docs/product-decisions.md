# Décisions produit et vocabulaire — FasoHoops.BF

Ce registre met en cohérence le cahier des charges, les contrats API et le plan d'implémentation. Il distingue les décisions explicitement fondées sur le cahier des charges des arbitrages qui demandent encore une validation produit/FEBBA.

## Décisions de travail

| Sujet | Décision de travail | Fondement / statut |
| --- | --- | --- |
| Plateforme mobile | Web mobile-first avec PWA installable et mode hors ligne partiel au lancement. Le cache offline ne stocke que l'app shell et les ressources statiques publiques ; pas de cache API, profil, conversation, jeton ou donnée personnelle. | Exigence explicite du cahier, §2.2 et §6.1. L'architecture précédente « pas de PWA » est remplacée. |
| Authentification | JWT d'accès court gardé en mémoire ; refresh rotatif dans cookie `HttpOnly`, `Secure` en HTTPS et `SameSite` adapté ; défense CSRF vérifiée côté serveur. Aucun jeton dans `localStorage`. | Cahier §6.2 et exigences backend. Les gardes React restent une aide UX. |
| Mineurs | Profil non découvrable par défaut. La découvrabilité et les champs visibles sont autorisés côté backend après consentement valide et selon le rôle ; les coordonnées privées ne sont jamais renvoyées. Les agents doivent être validés avant tout accès autorisé. | Cahier §6.4 ; aucun calcul de visibilité fondé uniquement sur l'âge côté client. |
| Paiement | CinetPay par redirection ; confirmation côté serveur via webhook authentifié/signé, idempotent et rapproché avec le montant/transaction. L'application ne collecte ni ne transmet d'OTP de paiement. | Décision MVP existante et cahier §10. Le mode LigdiCash/OTP direct est retiré du contrat MVP. |
| Priorité MVP | Commencer par les parcours prioritaires de §5.6 : identité/profils, découverte et recrutement, messagerie, validation FEBBA, consentement tuteur. | Ordre fondé sur les user stories prioritaires, avec tests de sécurité à chaque verticale. |

## Arbitrages à faire valider par le responsable produit/FEBBA

Le cahier des charges contient des périmètres différents selon les sections. La liste « inclus » de §2.1 cite les abonnements payants et les tableaux de bord/export ; §5.6 reporte l'abonnement payant et les statistiques détaillées à la version 2. La feuille de route suit provisoirement la priorisation détaillée de §5.6 : statistiques de base seulement si elles sont nécessaires à la découverte, et paiement/abonnement en phase 2. Ce choix ne transforme pas le périmètre contractuel sans validation du responsable produit.

À valider avant de figer les schémas et les contrats :

1. Les événements et inscriptions sont-ils requis pour le premier MVP ou après les parcours de recrutement ?
2. Les statistiques minimales du MVP sont-elles des données de profil, des statistiques de match vérifiées, ou les deux ? Qui les valide ?
3. L'accès des agents aux joueurs mineurs est-il autorisé après agrément FEBBA et consentement du tuteur, et avec quelles limites ?
4. Quelles preuves établissent le consentement parental et la validation des licences/structures auprès de la FEBBA ?
5. Quels documents, obligations et événements de facturation CinetPay sont requis pour le pilote ?

## Glossaire et champs métier

- **Rôle** : catégorie d'autorisation (`PLAYER`, `CLUB`, `COACH`, `AGENT`, `GUARDIAN`, `ADMIN`). Un rôle ne prouve pas l'identité ou l'agrément.
- **Validation FEBBA** : décision d'approbation vérifiée et horodatée, distincte du rôle et du statut d'abonnement.
- **Catégorie d'âge** : U15/U18/U20, déterminée selon les règles de compétition et la date de référence définies par la FEBBA ; distincte du niveau sportif.
- **Niveau sportif** : évaluation de pratique (débutant, intermédiaire, avancé, semi-professionnel, professionnel), avec critères à faire définir par la FEBBA. Ne jamais assimiler `U18` à `AVANCE`.
- **Licence** : statut fédéral vérifié ; ne pas afficher « certifié » ou « officiel » sur la base d'une donnée libre saisie par l'utilisateur.
- **Découvrabilité** : possibilité d'apparaître dans l'annuaire/recherche. Elle n'implique pas l'accès aux coordonnées privées.
- **Consentement parental** : accord traçable et révocable, attaché à un texte/version et un joueur, avec statut et horodatage vérifiés côté serveur.
- **Mise en relation** : offre, candidature ou conversation entre acteurs autorisés ; ne désigne pas une mutation ou un transfert officiel, explicitement hors périmètre de phase 1.

## Décisions propriétaire — à confirmer

- **Statut PENDING** — un compte peut se connecter, mais ne publie pas et n'accède pas aux profils de mineurs. *(owner decision, to be confirmed)*
- **Statut REJECTED** — l'accès est refusé. *(owner decision, to be confirmed)*
- **Adulte** — un adulte n'est visible que s'il active explicitement sa visibilité. *(owner decision, to be confirmed)*
- **Mineur** — invisible par défaut; visible aux recruteurs validés uniquement avec une catégorie d'âge U15/U18/U20, sans nom de famille, sans photo publique et sans date de naissance. *(owner decision, to be confirmed)*
- **Pagination** — 20 éléments par défaut, 50 maximum; tris autorisés : `createdAt`, `updatedAt`, `displayName`, `ageCategory`, `city`, `position`, `level`, avec direction `asc` ou `desc`. *(owner decision, to be confirmed)*
- **Médias** — les métadonnées EXIF sont supprimées avant toute publication. *(owner decision, to be confirmed)*
