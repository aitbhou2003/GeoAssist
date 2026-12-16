# GeoAssist V2 — API

All protected HTTP endpoints require the existing `jwt` HttpOnly cookie. Client routes verify ownership of the requested site, intervention or notification. JSON examples omit standard `success` and `message` wrapper fields where they add no feature-specific information.

## Interventions and priority

### `POST /api/interventions`

Client only. Required fields: `titre`, `description`, `site`. Optional fields: `priorite` (`low`, `normal`, `high`, `critical`, defaults to `normal`) and `equipement`. If an equipment ID is supplied, it must belong to the selected site.

The response includes the intervention’s `priorite`, `responseDeadline`, `resolutionDeadline`, and computed `sla` summary.

### `GET /api/interventions`

Client and technician. The server scopes results to the authenticated client or the technician’s assigned interventions. Optional query parameters:

| Parameter | Values |
| --- | --- |
| `statut` | `a_prendre_en_charge`, `affectee`, `en_cours`, `terminee` |
| `secteur` | Secteur ObjectId |
| `priorite` | `low`, `normal`, `high`, `critical` |
| `enRetard` | `true` to return interventions with an overdue response or resolution SLA |

### `PATCH /api/interventions/:id/priorite`

Client only. A client may update its own intervention while it is still `a_prendre_en_charge` and has no assigned technician.

```json
{ "priorite": "critical" }
```

The server recalculates both deadlines from the intervention’s original creation time.

### `GET /api/interventions/proches?rayon=10&priorite=high`

Technician only. `rayon` is required (0.1–50 km); `priorite` is optional. Results keep the five closest candidates after applying a configurable priority score:

```text
score = distanceKm - (priorityRank × NEARBY_PRIORITY_BONUS_KM)
priorityRank: low=0, normal=1, high=2, critical=3
```

Results sort by score, then actual distance. The default bonus is `0.5 km` per priority rank.

### `GET /api/interventions/:id/historique`

Client owner or assigned technician. Returns the intervention, history, notes, site, equipment, deadlines and computed SLA details.

### `GET /api/interventions/sla-summary`

Client only. Returns counts for open and overdue interventions, average measured response/resolution times, and compliance rates. Unfinished work is excluded from measured averages and compliance denominators.

An intervention’s `sla` object uses `pending`, `within`, or `overdue` for `status`, `responseStatus`, and `resolutionStatus`. An unfinished intervention remains pending until its deadline; the server marks it overdue after the deadline. `responseTimeMs` is measured from creation to the `affectee` history timestamp, and `resolutionTimeMs` is measured from creation to `dateCloture`.

## Equipment

All equipment routes are client only and enforce ownership through the equipment’s site.

| Method and path | Purpose |
| --- | --- |
| `GET /api/equipements?site=:siteId` | List equipment for an owned site |
| `GET /api/equipements/:id` | Get one equipment record |
| `POST /api/equipements` | Create equipment |
| `PATCH /api/equipements/:id` | Update equipment fields or state |
| `DELETE /api/equipements/:id` | Delete equipment if no intervention references it |

Equipment fields are `nom`, `reference`, `numeroSerie`, `categorie`, `description`, `site`, `dateInstallation`, `dateFinGarantie`, and `etat`. Categories: `electricite`, `plomberie`, `climatisation`, `informatique`, `autre`. States: `fonctionnel`, `en_panne`, `en_maintenance`. Warranty end must not precede installation.

An equipment record can be assigned only to a site owned by the authenticated client. A referenced equipment record cannot be deleted or moved to another site.

## Notifications

### HTTP API

| Method and path | Purpose |
| --- | --- |
| `GET /api/notifications?limit=30` | List the authenticated user’s recent notifications and unread count; `limit` is 1–50 |
| `PATCH /api/notifications/:id/read` | Mark one of the authenticated user’s notifications as read |

### Socket.IO

Socket connections use the same `jwt` cookie. The server derives the user ID and role from the verified token and joins `private-user:<userId>` itself. Clients cannot request a room or select a recipient. The server emits `notification:new` after storing a notification.

Events are created for eligible technicians when an intervention is opened; the client when it is accepted, started, or completed; the other participant when a note is added; and the client when a response or resolution SLA expires. Notifications remain available through HTTP after disconnects and are refreshed on socket reconnection.

## SLA configuration

The default response/resolution limits are critical 30 min/2 h, high 2 h/8 h, normal 24 h/48 h and low 48 h/96 h. Each limit is configurable with the `SLA_<PRIORITY>_RESPONSE_MINUTES` and `SLA_<PRIORITY>_RESOLUTION_MINUTES` variables in `backend/.env.example`.

At backend startup, interventions without deadlines are backfilled from `createdAt` and priority. A server monitor checks deadlines every `SLA_CHECK_INTERVAL_MS` (default 60 seconds) and atomically claims each overdue alert once. It does not depend on a browser being open.
