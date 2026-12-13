import { useState } from "react";
import { Link } from "react-router-dom";
import { getSectorStatistics } from "../../services/statistique.service";

export default function ClientStatistics() {
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [statistics, setStatistics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const filters = {};
      if (dateDebut) filters.dateDebut = dateDebut;
      if (dateFin) filters.dateFin = dateFin;

      const response = await getSectorStatistics(filters);
      setStatistics(response.data || []);
      setLoaded(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Impossible de charger les statistiques.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Mes statistiques par secteur</h2>
        <Link to="/client" className="btn btn-outline-secondary">
          Retour au tableau de bord
        </Link>
      </div>

      <form className="card card-body mb-4" onSubmit={handleSubmit}>
        <div className="row g-3 align-items-end">
          <div className="col-md-4">
            <label htmlFor="date-start" className="form-label">
              Du
            </label>
            <input
              id="date-start"
              type="date"
              className="form-control"
              value={dateDebut}
              onChange={(event) => setDateDebut(event.target.value)}
            />
          </div>

          <div className="col-md-4">
            <label htmlFor="date-end" className="form-label">
              Au
            </label>
            <input
              id="date-end"
              type="date"
              className="form-control"
              value={dateFin}
              onChange={(event) => setDateFin(event.target.value)}
            />
          </div>

          <div className="col-md-4">
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Chargement…" : "Afficher les statistiques"}
            </button>
          </div>
        </div>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loaded && statistics.length === 0 && !error && (
        <div className="alert alert-light border">
          Aucune intervention pour cette période.
        </div>
      )}

      {statistics.length > 0 && (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>Secteur</th>
                <th>Total</th>
                <th>Terminées</th>
                <th>Délai moyen (minutes)</th>
              </tr>
            </thead>
            <tbody>
              {statistics.map((row) => (
                <tr key={row.secteur._id}>
                  <td>
                    {row.secteur.libelle}{" "}
                    <span className="text-muted">({row.secteur.code})</span>
                  </td>
                  <td>{row.total}</td>
                  <td>{row.terminees}</td>
                  <td>
                    {row.averageDurationMinutes == null
                      ? "—"
                      : Number(row.averageDurationMinutes).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}