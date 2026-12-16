import { useCallback, useEffect, useState } from "react";
import {
  finishIntervention,
  getMyInterventions,
  startIntervention,
} from "../../services/intervention.service";
import InterventionNotes from "../common/InterventionNotes";
import { Link } from "react-router-dom";
import SlaBadge from "../common/SlaBadge";

const labels = {
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export default function TechnicianMissions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");

  const loadMissions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getMyInterventions();
      setMissions(response.data || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Impossible de charger vos missions.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadMessions() {
      await loadMissions();
    }
    loadMessions();
  }, [loadMissions]);

  async function changeStatus(mission) {
    setBusyId(mission._id);
    setMessage("");

    try {
      if (mission.statut === "affectee") {
        await startIntervention(mission._id);
        setMessage("Intervention démarrée.");
      } else if (mission.statut === "en_cours") {
        await finishIntervention(mission._id);
        setMessage("Intervention terminée.");
      }

      await loadMissions();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Impossible de mettre à jour cette mission.",
      );
    } finally {
      setBusyId("");
    }
  }

  const activeMissions = missions.filter((mission) =>
    ["affectee", "en_cours"].includes(mission.statut),
  );
  const finishedMissions = missions.filter(
    (mission) => mission.statut === "terminee",
  );

  if (loading) {
    return (
      <section className="ui-card grid min-h-44 place-content-center justify-items-center gap-3 text-sm text-slate-500">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement" />
        Chargement des missions…
      </section>
    );
  }

  return (
    <section className="ui-card">
      <div className="mb-5">
        <p className="eyebrow">Affectations</p>
        <h2 className="section-title">Mes missions</h2>
      </div>

      {message && (
        <div className="ui-alert ui-alert-info" role="status">
          {message}
        </div>
      )}

      {activeMissions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center text-sm text-slate-500">
          Aucune mission active pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {activeMissions.map((mission) => (
            <article className="rounded-2xl border border-slate-200 bg-white p-4 transition duration-200 hover:border-brand-200 hover:shadow-lg hover:shadow-slate-900/[0.04]" key={mission._id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong className="text-sm text-ink-950">{mission.titre}</strong>
                <span className="ui-badge">
                  {labels[mission.statut]}
                </span>
                <SlaBadge value={mission.sla?.status} />
              </div>

              <p className="mb-3 mt-2 text-sm leading-6 text-slate-600">{mission.description}</p>
              <div className="text-xs leading-5 text-slate-500">
                {mission.site?.nom} · {mission.site?.adresse} ·{" "}
                {mission.secteur?.libelle}
              </div>

              <button
                type="button"
                className="ui-button ui-button-primary mt-4 min-h-10 px-3.5 py-2 text-xs"
                disabled={busyId === mission._id}
                onClick={() => changeStatus(mission)}
              >
                {busyId === mission._id
                  ? "Mise à jour…"
                  : mission.statut === "affectee"
                    ? "Démarrer"
                    : "Terminer"}
              </button>

              <InterventionNotes
                interventionId={mission._id}
                initialNotes={mission.notes || []}
                canAdd={mission.statut !== "terminee"}
              />
              <Link
                to={`/technicien/interventions/${mission._id}`}
                className="ui-button ui-button-quiet mt-2 min-h-10 px-3.5 py-2 text-xs"
              >
                Voir l’historique
              </Link>
            </article>
          ))}
        </div>
      )}

      {finishedMissions.length > 0 && (
        <>
          <h3 className="mb-3 mt-7 text-sm font-bold uppercase tracking-wide text-slate-500">Missions terminées</h3>
          <ul className="ui-list">
            {finishedMissions.map((mission) => (
              <li className="ui-list-item" key={mission._id}>
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-sm text-ink-950">{mission.titre}</strong>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Terminée</span>
                  <SlaBadge value={mission.sla?.status} />
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {mission.site?.nom} · {mission.secteur?.libelle}
                </div>
                <Link
                  to={`/technicien/interventions/${mission._id}`}
                  className="ui-button ui-button-quiet mt-3 min-h-9 px-3 py-1.5 text-xs"
                >
                  Voir l’historique
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
