import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getInterventionDetails } from "../../services/intervention.service";

const labels = {
  a_prendre_en_charge: "À prendre en charge",
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export default function TechnicianInterventionDetails() {
  const { id } = useParams();
  const [intervention, setIntervention] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getInterventionDetails(id)
      .then((response) => setIntervention(response.data))
      .catch((err) =>
        setError(
          err.response?.data?.message ||
            "Impossible de charger l’historique de cette mission.",
        ),
      );
  }, [id]);

  if (error) {
    return (
      <div className="container p-4">
        <div className="alert alert-danger">{error}</div>
        <Link to="/technicien">Retour aux missions</Link>
      </div>
    );
  }

  if (!intervention) {
    return <div className="container p-4">Chargement de l’historique…</div>;
  }

  return (
    <div className="container p-4">
      <Link to="/technicien" className="btn btn-outline-secondary mb-4">
        Retour aux missions
      </Link>

      <h2>{intervention.titre}</h2>
      <p className="text-muted">{intervention.description}</p>

      <div className="card card-body mb-4">
        <p>
          <strong>Statut actuel :</strong>{" "}
          {labels[intervention.statut] || intervention.statut}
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

      <h3 className="h5">Historique des statuts</h3>

      {intervention.historique?.length ? (
        <ul className="list-group">
          {intervention.historique.map((entry, index) => (
            <li className="list-group-item" key={`${entry.date}-${index}`}>
              <strong>{labels[entry.statut] || entry.statut}</strong>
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
    </div>
  );
}