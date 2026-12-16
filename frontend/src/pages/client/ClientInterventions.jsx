import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyInterventions } from "../../services/intervention.service";
import { getAllSecteurs } from "../../services/secteur.service";
import PriorityBadge from "../../components/common/PriorityBadge";
import SlaBadge from "../../components/common/SlaBadge";

const statuts = {
  a_prendre_en_charge: "À prendre en charge",
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export default function ClientInterventions() {
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [filters, setFilters] = useState({ statut: "", secteur: "", priorite: "", enRetard: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllSecteurs()
      .then((response) => setSecteurs(response.data || []))
      .catch(() => setError("Impossible de charger les secteurs."));
  }, []);

  useEffect(() => {
    async function loadInterventions() {
      try {
        setLoading(true);
        setError("");

        const params = {};
        if (filters.statut) params.statut = filters.statut;
        if (filters.secteur) params.secteur = filters.secteur;
        if (filters.priorite) params.priorite = filters.priorite;
        if (filters.enRetard) params.enRetard = true;

        const response = await getMyInterventions(params);
        setInterventions(response.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Impossible de charger vos signalements.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadInterventions();
  }, [filters]);

  return (
    <main className="page-shell page-shell-narrow">
      <header className="page-header">
        <div>
          <p className="eyebrow">Suivi des demandes</p>
          <h1 className="page-title">Mes signalements</h1>
          <p className="page-subtitle">Consultez les demandes et leur avancement par secteur.</p>
        </div>
        <Link to="/client/interventions/nouveau" className="ui-button ui-button-success">
          Signaler une panne
        </Link>
      </header>

      {error && <div className="ui-alert ui-alert-danger" role="alert">{error}</div>}

      <section className="ui-card mb-6">
        <div className="mb-5">
          <h2 className="section-title">Filtrer les demandes</h2>
          <p className="mt-1 text-sm text-slate-500">Affinez la liste par statut ou secteur.</p>
        </div>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <div>
          <label htmlFor="filter-status" className="ui-label">
            Statut
          </label>
          <select
            id="filter-status"
            className="ui-input"
            value={filters.statut}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                statut: event.target.value,
              }))
            }
          >
            <option value="">Tous les statuts</option>
            {Object.entries(statuts).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-sector" className="ui-label">
            Secteur
          </label>
          <select
            id="filter-sector"
            className="ui-input"
            value={filters.secteur}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                secteur: event.target.value,
              }))
            }
          >
            <option value="">Tous les secteurs</option>
            {secteurs.map((secteur) => (
              <option key={secteur._id} value={secteur._id}>
                {secteur.libelle}
                {secteur.actif ? "" : " (inactif)"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-priority" className="ui-label">
            Priorité
          </label>
          <select
            id="filter-priority"
            className="ui-input"
            value={filters.priorite}
            onChange={(event) =>
              setFilters((current) => ({ ...current, priorite: event.target.value }))
            }
          >
            <option value="">Toutes les priorités</option>
            <option value="critical">Critique</option>
            <option value="high">Élevée</option>
            <option value="normal">Normale</option>
            <option value="low">Faible</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-sla" className="ui-label">SLA</label>
          <select
            id="filter-sla"
            className="ui-input"
            value={filters.enRetard}
            onChange={(event) => setFilters((current) => ({ ...current, enRetard: event.target.value }))}
          >
            <option value="">Tous les délais</option>
            <option value="true">En retard</option>
          </select>
        </div>

        <div>
          <button
            type="button"
            className="ui-button ui-button-quiet w-full"
            onClick={() => setFilters({ statut: "", secteur: "", priorite: "", enRetard: "" })}
          >
            Effacer
          </button>
        </div>
        </div>
      </section>

      {loading ? (
        <div className="ui-card grid min-h-48 place-content-center justify-items-center gap-3 text-sm text-slate-500">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement" />
          Chargement des signalements…
        </div>
      ) : interventions.length === 0 ? (
        <div className="ui-card text-center">
          <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-xl text-brand-600" aria-hidden="true">⌕</span>
          <h2 className="section-title">Aucun signalement trouvé</h2>
          <p className="mt-2 text-sm text-slate-500">Modifiez les filtres ou créez une nouvelle demande.</p>
        </div>
      ) : (
        <section className="ui-list">
          {interventions.map((intervention) => (
            <Link
              key={intervention._id}
              to={`/client/interventions/${intervention._id}`}
              className="ui-list-link"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong className="text-base text-ink-950">{intervention.titre}</strong>
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge value={intervention.priorite} />
                  <SlaBadge value={intervention.sla?.status} />
                  <span className="ui-badge">
                    {statuts[intervention.statut] || intervention.statut}
                  </span>
                </div>
              </div>
              <div className="mt-2 text-sm text-slate-500">
                {intervention.site?.nom} · {intervention.secteur?.libelle}
              </div>
              <div className="mt-3 text-xs font-medium text-slate-400">
                {new Date(intervention.createdAt).toLocaleString()}
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
