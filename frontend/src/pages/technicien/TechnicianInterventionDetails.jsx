import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getInterventionDetails } from "../../services/intervention.service";
import SlaPanel from "../../components/common/SlaPanel";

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
      <main className="page-shell page-shell-narrow">
        <div className="ui-alert ui-alert-danger" role="alert">{error}</div>
        <Link to="/technicien" className="ui-button ui-button-quiet">Retour aux missions</Link>
      </main>
    );
  }

  if (!intervention) {
    return <main className="page-shell page-shell-narrow"><div className="ui-card text-sm text-slate-500">Chargement de l’historique…</div></main>;
  }

  return (
    <main className="page-shell page-shell-narrow">
      <Link to="/technicien" className="ui-button ui-button-quiet mb-7">
        Retour aux missions
      </Link>

      <header className="mb-7">
        <p className="eyebrow">Historique de mission</p>
        <h1 className="page-title">{intervention.titre}</h1>
        <p className="page-subtitle">{intervention.description}</p>
      </header>

      <section className="ui-card mb-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Informations</h2>
          <span className="ui-badge">{labels[intervention.statut] || intervention.statut}</span>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><dt className="ui-label">Site</dt><dd className="text-sm font-semibold text-ink-950">{intervention.site?.nom || "—"}</dd></div>
          <div><dt className="ui-label">Adresse</dt><dd className="text-sm font-semibold text-ink-950">{intervention.site?.adresse || "—"}</dd></div>
          <div><dt className="ui-label">Secteur</dt><dd className="text-sm font-semibold text-ink-950">{intervention.secteur?.libelle || "—"}</dd></div>
          <div><dt className="ui-label">Équipement</dt><dd className="text-sm font-semibold text-ink-950">{intervention.equipement?.nom || "Aucun équipement associé"}{intervention.equipement?.reference ? ` · ${intervention.equipement.reference}` : ""}</dd></div>
        </dl>
      </section>

      <SlaPanel sla={intervention.sla} />

      <h2 className="section-title mb-4">Historique des statuts</h2>

      {intervention.historique?.length ? (
        <ul className="ui-list">
          {intervention.historique.map((entry, index) => (
            <li className="ui-list-item" key={`${entry.date}-${index}`}>
              <strong className="text-sm text-ink-950">{labels[entry.statut] || entry.statut}</strong>
              <div className="mt-1 text-xs text-slate-500">
                {new Date(entry.date).toLocaleString()}
                {" · "}
                {entry.acteur?.nom || entry.acteur?.email || "Utilisateur"}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-card text-sm text-slate-500">Aucun historique disponible.</p>
      )}
    </main>
  );
}
