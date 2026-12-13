import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getInterventionDetails } from "../../services/intervention.service";
import InterventionNotes from "../../components/common/InterventionNotes";

const statuts = {
  a_prendre_en_charge: "À prendre en charge",
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export default function ClientInterventionDetails() {
  const { id } = useParams();
  const [intervention, setIntervention] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getInterventionDetails(id)
      .then((response) => setIntervention(response.data))
      .catch((err) =>
        setError(
          err.response?.data?.message ||
            "Impossible de charger ce signalement.",
        ),
      );
  }, [id]);

  if (error) {
    return (
      <div className="container p-4">
        <div className="alert alert-danger">{error}</div>
        <Link to="/client/interventions">Retour aux signalements</Link>
      </div>
    );
  }

  if (!intervention) {
    return <div className="container p-4">Chargement du signalement…</div>;
  }

  return (
    <div className="container p-4">
      <Link
        to="/client/interventions"
        className="btn btn-outline-secondary mb-4"
      >
        Retour aux signalements
      </Link>

      <h2>{intervention.titre}</h2>
      <p className="text-muted">{intervention.description}</p>

      <div className="card card-body mb-4">
        <p>
          <strong>Statut :</strong>{" "}
          {statuts[intervention.statut] || intervention.statut}
        </p>
        <p>
          <strong>Site :</strong> {intervention.site?.nom || "—"}
        </p>
        <p>
          <strong>Adresse :</strong> {intervention.site?.adresse || "—"}
        </p>
        <p className="mb-0">
          <strong>Secteur :</strong> {intervention.secteur?.libelle || "—"}
        </p>
      </div>

      <h4>Historique</h4>
      {intervention.historique?.length ? (
        <ul className="list-group">
          {intervention.historique.map((entry, index) => (
            <li className="list-group-item" key={`${entry.date}-${index}`}>
              <strong>{statuts[entry.statut] || entry.statut}</strong>
              <div className="small text-muted">
                {new Date(entry.date).toLocaleString()}
                {" · "}
                {entry.acteur?.nom || entry.acteur?.email || "Utilisateur"}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>Aucun historique disponible.</p>
      )}
      <InterventionNotes
        interventionId={intervention._id}
        initialNotes={intervention.notes || []}
        canAdd={intervention.statut !== "terminee"}
      />
    </div>
  );
}
