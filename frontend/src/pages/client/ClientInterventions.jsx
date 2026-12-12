import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyInterventions } from "../../services/intervention.service";
import { getAllSecteurs } from "../../services/secteur.service";

const statuts = {
  a_prendre_en_charge: "À prendre en charge",
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export default function ClientInterventions() {
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [filters, setFilters] = useState({ statut: "", secteur: "" });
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
    <div className="container p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Mes signalements</h2>
        <Link to="/client/interventions/nouveau" className="btn btn-success">
          Signaler une panne
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-md-5">
          <label htmlFor="filter-status" className="form-label">
            Statut
          </label>
          <select
            id="filter-status"
            className="form-select"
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

        <div className="col-md-5">
          <label htmlFor="filter-sector" className="form-label">
            Secteur
          </label>
          <select
            id="filter-sector"
            className="form-select"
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

        <div className="col-md-2 d-flex align-items-end">
          <button
            type="button"
            className="btn btn-outline-secondary w-100"
            onClick={() => setFilters({ statut: "", secteur: "" })}
          >
            Effacer
          </button>
        </div>
      </div>

      {loading ? (
        <p>Chargement des signalements…</p>
      ) : interventions.length === 0 ? (
        <div className="alert alert-light border">
          Aucun signalement ne correspond aux filtres.
        </div>
      ) : (
        <div className="list-group">
          {interventions.map((intervention) => (
            <Link
              key={intervention._id}
              to={`/client/interventions/${intervention._id}`}
              className="list-group-item list-group-item-action"
            >
              <div className="d-flex justify-content-between gap-3">
                <strong>{intervention.titre}</strong>
                <span className="badge text-bg-primary">
                  {statuts[intervention.statut] || intervention.statut}
                </span>
              </div>
              <div className="text-muted small mt-1">
                {intervention.site?.nom} · {intervention.secteur?.libelle}
              </div>
              <div className="small mt-2">
                {new Date(intervention.createdAt).toLocaleString()}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}