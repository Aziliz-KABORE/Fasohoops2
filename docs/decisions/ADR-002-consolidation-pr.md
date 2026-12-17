# ADR-002 — Consolidation PR10 vers PR12

- **Statut :** Accepté
- **Date :** 2026-12-15
- **Périmètre :** Gouvernance de livraison / tranche A1 (docs, stack, auth, e2e, CI)

## Contexte

La PR10 portait une partie des correctifs de la tranche de stabilisation. Pour éviter la dispersion des revues et des correctifs liés (stack, auth, e2e, CI), l'équipe a décidé de regrouper le travail restant dans une seule PR active.

## Décision

1. **PR10 fermée** : la PR10 n'est plus la PR de référence pour cette tranche.
2. **Correctifs portés dans PR12** : les correctifs de PR10 et les ajustements en cours sont consolidés dans PR12.
3. **Cible technique au moment de la décision** : Java 17 + Spring Boot 3.5.16, conformément à ADR-001. Cette cible a depuis été supersédée par ADR-004.
4. **Nettoyage d'artefacts** : les artefacts générés `frontend/dist-e2e-mock/**` ne doivent pas être versionnés dans la PR de consolidation.
5. **Condition de merge** : PR12 ne peut être fusionnée qu'avec **CI verte** et preuves de vérification/revue requises par le processus du projet.

## Conséquences

- Une seule PR ouverte pour cette tranche (PR12), ce qui simplifie la revue et la traçabilité.
- Les preuves de vérification (commandes, date, résultat) doivent être rattachées à PR12 avant tout statut `✅ verified`.
- Les changements de périmètre sensibles (frontend, backend, CI, docs) doivent rester coordonnés pour éviter les conflits de travail parallèles.

## Références

- `docs/decisions/ADR-001-stack.md`
- `docs/PROGRESS.md`
