import { useState } from "react";
import {
  acceptIntervention,
  findNearbyInterventions,
} from "../../services/intervention.service";
import { updateMyAvailability } from "../../services/technicien.service";
import PriorityBadge from "../common/PriorityBadge";

export default function NearbyInterventions({ initialAvailability = false }) {
  const [available, setAvailable] = useState(initialAvailability);
  const [rayon, setRayon] = useState("10");
  const [priorite, setPriorite] = useState("");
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
      const response = await findNearbyInterventions(Number(rayon), priorite);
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
    <section className="ui-card">
      <div className="mb-5">
        <p className="eyebrow">Missions disponibles</p>
        <h2 className="section-title">À proximité</h2>
      </div>

      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3">
        <span className="text-sm font-medium text-slate-600">Ma disponibilité</span>
        <span className={`inline-flex items-center gap-2 text-sm font-bold ${available ? "text-emerald-700" : "text-slate-500"}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${available ? "animate-[soft-pulse_2s_ease-in-out_infinite] bg-emerald-500" : "bg-slate-400"}`} />
          {available ? "Disponible" : "Indisponible"}
        </span>
      </div>

      <button
        type="button"
        className={`ui-button mb-5 w-full ${available ? "ui-button-quiet" : "ui-button-success"}`}
        onClick={toggleAvailability}
      >
        {available ? "Devenir indisponible" : "Devenir disponible"}
      </button>

      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="search-radius" className="ui-label">
            Rayon de recherche (km)
          </label>
          <input
            id="search-radius"
            type="number"
            className="ui-input"
            min="0.1"
            max="50"
            step="0.1"
            value={rayon}
            onChange={(event) => setRayon(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="nearby-priority" className="ui-label">
            Filtrer par priorité
          </label>
          <select
            id="nearby-priority"
            className="ui-input"
            value={priorite}
            onChange={(event) => setPriorite(event.target.value)}
          >
            <option value="">Toutes</option>
            <option value="critical">Critique</option>
            <option value="high">Élevée</option>
            <option value="normal">Normale</option>
            <option value="low">Faible</option>
          </select>
        </div>

        <div>
          <button
            type="button"
            className="ui-button ui-button-primary w-full sm:w-auto"
            onClick={search}
            disabled={!available || loading}
          >
            {loading ? "Recherche…" : "Rechercher"}
          </button>
        </div>
      </div>

      {message && (
        <p className="ui-alert ui-alert-info mt-4" role="status">
          {message}
        </p>
      )}

      {interventions.length > 0 && (
        <div className="mt-4 space-y-3">
          {interventions.map((intervention) => (
            <article className="rounded-2xl border border-slate-200 bg-white p-4" key={intervention._id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong className="text-sm text-ink-950">{intervention.titre}</strong>
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge value={intervention.priorite} />
                  <span className="ui-badge">
                    {Number(intervention.distance).toFixed(2)} km
                  </span>
                </div>
              </div>
              <div className="mt-2 text-xs text-slate-500">
                {intervention.site?.nom} · {intervention.secteur?.libelle}
              </div>
              <p className="mb-0 mt-3 text-sm leading-6 text-slate-600">{intervention.description}</p>
              <button
                type="button"
                className="ui-button ui-button-success mt-4 min-h-10 px-3.5 py-2 text-xs"
                onClick={() => handleAccept(intervention._id)}
              >
                Prendre en charge
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
