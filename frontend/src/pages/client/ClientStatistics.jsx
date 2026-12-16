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
    <main className="page-shell page-shell-narrow">
      <header className="page-header">
        <div>
          <p className="eyebrow">Analyse d’activité</p>
          <h1 className="page-title">Statistiques par secteur</h1>
          <p className="page-subtitle">Suivez le volume et le délai de traitement des interventions.</p>
        </div>
        <Link to="/client" className="ui-button ui-button-quiet">
          Retour au tableau de bord
        </Link>
      </header>

      <form className="ui-card mb-6" onSubmit={handleSubmit}>
        <div className="mb-5">
          <h2 className="section-title">Choisir une période</h2>
          <p className="mt-1 text-sm text-slate-500">Les dates sont facultatives. La date de fin inclut toute la journée.</p>
        </div>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <label htmlFor="date-start" className="ui-label">
              Du
            </label>
            <input
              id="date-start"
              type="date"
              className="ui-input"
              value={dateDebut}
              onChange={(event) => setDateDebut(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="date-end" className="ui-label">
              Au
            </label>
            <input
              id="date-end"
              type="date"
              className="ui-input"
              value={dateFin}
              onChange={(event) => setDateFin(event.target.value)}
            />
          </div>

          <div>
            <button className="ui-button ui-button-primary w-full md:w-auto" disabled={loading}>
              {loading ? "Chargement…" : "Afficher les statistiques"}
            </button>
          </div>
        </div>
      </form>

      {error && <div className="ui-alert ui-alert-danger" role="alert">{error}</div>}

      {loaded && statistics.length === 0 && !error && (
        <div className="ui-card text-center">
          <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-xl text-brand-600" aria-hidden="true">⌕</span>
          <h2 className="section-title">Aucune intervention sur cette période</h2>
          <p className="mt-2 text-sm text-slate-500">
            Essayez une période plus large pour afficher des résultats.
          </p>
        </div>
      )}

      {statistics.length > 0 && (
        <section className="ui-card">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Résultats</p>
              <h2 className="section-title">Activité des secteurs</h2>
            </div>
            <span className="ui-badge">{statistics.length} secteur{statistics.length > 1 ? "s" : ""}</span>
          </div>
          <div className="ui-table-wrap">
          <table className="ui-table">
            <thead>
              <tr>
                <th>Secteur</th>
                <th>Total</th>
                <th>Terminées</th>
                <th>Délai moyen (minutes)</th>
              </tr>
            </thead>
            <tbody>
              {statistics.map((row, index) => (
                <tr key={row.secteur?._id || index}>
                  <td>
                    <span className="font-semibold text-ink-950">{row.secteur?.libelle || "Secteur"}</span>{" "}
                    <span className="text-xs text-slate-400">({row.secteur?.code || "—"})</span>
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
        </section>
      )}
    </main>
  );
}
