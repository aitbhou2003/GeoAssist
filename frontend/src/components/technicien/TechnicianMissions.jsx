import { useCallback, useEffect, useState } from "react";
import {
  finishIntervention,
  getMyInterventions,
  startIntervention,
} from "../../services/intervention.service";
import InterventionNotes from "../common/InterventionNotes";
import { Link } from "react-router-dom";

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
    return <p className="mt-4">Chargement des missions…</p>;
  }

  return (
    <section className="card card-body mt-4">
      <h2 className="h5">Mes missions</h2>

      {message && (
        <div className="alert alert-info" role="status">
          {message}
        </div>
      )}

      {activeMissions.length === 0 ? (
        <p>Aucune mission active.</p>
      ) : (
        <div className="list-group">
          {activeMissions.map((mission) => (
            <div className="list-group-item" key={mission._id}>
              <div className="d-flex justify-content-between gap-3">
                <strong>{mission.titre}</strong>
                <span className="badge text-bg-primary">
                  {labels[mission.statut]}
                </span>
              </div>

              <p className="mb-1 mt-2">{mission.description}</p>
              <div className="small text-muted">
                {mission.site?.nom} · {mission.site?.adresse} ·{" "}
                {mission.secteur?.libelle}
              </div>

              <button
                type="button"
                className="btn btn-sm btn-primary mt-3"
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
                className="btn btn-sm btn-outline-secondary mt-2"
              >
                Voir l’historique
              </Link>
            </div>
          ))}
        </div>
      )}

      {finishedMissions.length > 0 && (
        <>
          <h3 className="h6 mt-4">Missions terminées</h3>
          <ul className="list-group">
            {finishedMissions.map((mission) => (
              <li className="list-group-item" key={mission._id}>
                <strong>{mission.titre}</strong>
                <span className="badge text-bg-secondary ms-2">Terminée</span>
                <div className="small text-muted">
                  {mission.site?.nom} · {mission.secteur?.libelle}
                </div>
                <Link
                  to={`/technicien/interventions/${mission._id}`}
                  className="btn btn-sm btn-outline-secondary mt-2"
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
