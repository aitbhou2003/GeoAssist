import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getInterventionDetails } from "../../services/intervention.service";
import InterventionNotes from "../../components/common/InterventionNotes";
import PriorityBadge from "../../components/common/PriorityBadge";
import { updateInterventionPriority } from "../../services/intervention.service";
import SlaPanel from "../../components/common/SlaPanel";

const statuts = {
  a_prendre_en_charge: "À prendre en charge",
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

export default function ClientInterventionDetails() {
  const { id } = useParams();
  const [intervention, setIntervention] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [priorityError, setPriorityError] = useState("");
  const [updatingPriority, setUpdatingPriority] = useState(false);

  async function handlePriorityChange(priorite) {
    setPriorityError("");
    setUpdatingPriority(true);
    try {
      const response = await updateInterventionPriority(id, priorite);
      setIntervention(response.data);
    } catch (err) {
      setPriorityError(err.response?.data?.message || "Impossible de modifier la priorité.");
    } finally {
      setUpdatingPriority(false);
    }
  }

  useEffect(() => {
    getInterventionDetails(id)
      .then((response) => setIntervention(response.data))
      .catch((err) =>
        setLoadError(
          err.response?.data?.message ||
            "Impossible de charger ce signalement.",
        ),
      );
  }, [id]);

  if (loadError) {
    return (
      <main className="page-shell page-shell-narrow">
        <div className="ui-alert ui-alert-danger" role="alert">{loadError}</div>
        <Link to="/client/interventions" className="ui-button ui-button-quiet">Retour aux signalements</Link>
      </main>
    );
  }

  if (!intervention) {
    return <main className="page-shell page-shell-narrow"><div className="ui-card text-sm text-slate-500">Chargement du signalement…</div></main>;
  }

  return (
    <main className="page-shell page-shell-narrow">
      <Link
        to="/client/interventions"
        className="ui-button ui-button-quiet mb-7"
      >
        Retour aux signalements
      </Link>

      <header className="mb-7">
        <p className="eyebrow">Détail du signalement</p>
        <h1 className="page-title">{intervention.titre}</h1>
        <p className="page-subtitle">{intervention.description}</p>
      </header>

      <section className="ui-card mb-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">Informations</h2>
          <span className="ui-badge">{statuts[intervention.statut] || intervention.statut}</span>
        </div>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div><dt className="ui-label">Site</dt><dd className="text-sm font-semibold text-ink-950">{intervention.site?.nom || "—"}</dd></div>
          <div><dt className="ui-label">Adresse</dt><dd className="text-sm font-semibold text-ink-950">{intervention.site?.adresse || "—"}</dd></div>
          <div><dt className="ui-label">Secteur</dt><dd className="text-sm font-semibold text-ink-950">{intervention.secteur?.libelle || "—"}</dd></div>
          <div><dt className="ui-label">Équipement</dt><dd className="text-sm font-semibold text-ink-950">{intervention.equipement?.nom || "Aucun équipement associé"}{intervention.equipement?.reference ? ` · ${intervention.equipement.reference}` : ""}</dd></div>
          <div>
            <dt className="ui-label">Priorité</dt>
            {intervention.statut === "a_prendre_en_charge" ? (
              <div className="space-y-2">
                <PriorityBadge value={intervention.priorite} />
                <select
                  className="ui-input max-w-xs"
                  aria-label="Modifier la priorité"
                  value={intervention.priorite || "normal"}
                  onChange={(event) => handlePriorityChange(event.target.value)}
                  disabled={updatingPriority}
                >
                  <option value="low">Faible</option>
                  <option value="normal">Normale</option>
                  <option value="high">Élevée</option>
                  <option value="critical">Critique</option>
                </select>
              </div>
            ) : (
              <PriorityBadge value={intervention.priorite} />
            )}
          </div>
        </dl>
      </section>

      <SlaPanel sla={intervention.sla} />

      {priorityError && <div className="ui-alert ui-alert-danger mb-6" role="alert">{priorityError}</div>}

      <h2 className="section-title mb-4">Historique</h2>
      {intervention.historique?.length ? (
        <ul className="ui-list mb-7">
          {intervention.historique.map((entry, index) => (
            <li className="ui-list-item" key={`${entry.date}-${index}`}>
              <strong className="text-sm text-ink-950">{statuts[entry.statut] || entry.statut}</strong>
              <div className="mt-1 text-xs text-slate-500">
                {new Date(entry.date).toLocaleString()}
                {" · "}
                {entry.acteur?.nom || entry.acteur?.email || "Utilisateur"}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-card mb-7 text-sm text-slate-500">Aucun historique disponible.</p>
      )}
      <InterventionNotes
        interventionId={intervention._id}
        initialNotes={intervention.notes || []}
        canAdd={intervention.statut !== "terminee"}
      />
    </main>
  );
}
