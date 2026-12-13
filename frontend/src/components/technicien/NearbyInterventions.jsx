import { useState } from "react";
import {
  acceptIntervention,
  findNearbyInterventions,
} from "../../services/intervention.service";
import { updateMyAvailability } from "../../services/technicien.service";

export default function NearbyInterventions({ initialAvailability = false }) {
  const [available, setAvailable] = useState(initialAvailability);
  const [rayon, setRayon] = useState("10");
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function toggleAvailability() {
    setMessage("");

    try {
      const nextValue = !available;
      await updateMyAvailability(nextValue);
      setAvailable(nextValue);
      setInterventions([]);
      setMessage(
        nextValue
          ? "Vous êtes maintenant disponible."
          : "Vous êtes maintenant indisponible.",
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Impossible de modifier votre disponibilité.",
      );
    }
  }

  async function search() {
    setMessage("");
    setLoading(true);

    try {
      const response = await findNearbyInterventions(Number(rayon));
      setInterventions(response.data || []);

      if (!response.data?.length) {
        setMessage("Aucune intervention trouvée dans ce rayon.");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Impossible de rechercher les interventions.",
      );
      setInterventions([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept(id) {
    setMessage("");

    try {
      await acceptIntervention(id, rayon);
      setInterventions((current) =>
        current.filter((intervention) => intervention._id !== id),
      );
      setMessage("Intervention prise en charge avec succès.");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Impossible de prendre cette intervention.",
      );
    }
  }

  return (
    <section className="card card-body mt-4">
      <h2 className="h5">Interventions à proximité</h2>

      <p>
        Disponibilité :{" "}
        <strong>{available ? "Disponible" : "Indisponible"}</strong>
      </p>

      <button
        type="button"
        className={`btn ${available ? "btn-outline-danger" : "btn-success"} align-self-start mb-3`}
        onClick={toggleAvailability}
      >
        {available ? "Devenir indisponible" : "Devenir disponible"}
      </button>

      <div className="row g-2 align-items-end">
        <div className="col-sm-4">
          <label htmlFor="search-radius" className="form-label">
            Rayon de recherche (km)
          </label>
          <input
            id="search-radius"
            type="number"
            className="form-control"
            min="0.1"
            max="50"
            step="0.1"
            value={rayon}
            onChange={(event) => setRayon(event.target.value)}
          />
        </div>

        <div className="col-sm-auto">
          <button
            type="button"
            className="btn btn-primary"
            onClick={search}
            disabled={!available || loading}
          >
            {loading ? "Recherche…" : "Rechercher"}
          </button>
        </div>
      </div>

      {message && (
        <p className="mt-3 mb-0" role="status">
          {message}
        </p>
      )}

      {interventions.length > 0 && (
        <div className="list-group mt-3">
          {interventions.map((intervention) => (
            <div className="list-group-item" key={intervention._id}>
              <div className="d-flex justify-content-between gap-3">
                <strong>{intervention.titre}</strong>
                <span className="badge text-bg-primary">
                  {Number(intervention.distance).toFixed(2)} km
                </span>
              </div>
              <div className="small text-muted mt-1">
                {intervention.site?.nom} · {intervention.secteur?.libelle}
              </div>
              <p className="mb-0 mt-2">{intervention.description}</p>
              <button
                type="button"
                className="btn btn-sm btn-success mt-2"
                onClick={() => handleAccept(intervention._id)}
              >
                Prendre en charge
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
