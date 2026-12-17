# Guide de contribution — FasoHoops.BF

## Modèle de branches

| Branche | Rôle | Règles |
|---|---|---|
| `main` | **Production** | Protégée : PR obligatoire depuis `dev`, CI verte exigée, aucun push direct, tag `vX.Y.Z-<phase>` après merge. |
| `dev` | **Intégration** | Protégée par `dev-rules` (`Frontend CI` + `Build & Test` requis). PR obligatoire depuis les branches de travail. |
| `feat/*`, `fix/*`, `docs/*` | **Travail courant** | Créées depuis `origin/dev`, commits conventionnels, supprimées après merge. |

## Avant de pousser

Pour toute PR backend ou documentation, exécuter impérativement le garde-fou `Assert-BackendOnly` en PowerShell avant `git push` :

```powershell
function Assert-BackendOnly {
  git fetch origin dev --quiet ; $f = git diff --name-only origin/dev...HEAD | Select-String '^frontend/' ; if ($f) { throw "frontend modifié" }
}

Assert-BackendOnly
```

Ce contrôle garantit qu'aucun fichier sous `frontend/` (réservé au propriétaire frontend) n'est inclus dans une PR backend.
