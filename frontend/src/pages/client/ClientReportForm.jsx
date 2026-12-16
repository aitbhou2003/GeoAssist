import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMySites } from "../../services/site.service";
import { createIntervention } from "../../services/intervention.service";
import { getEquipmentBySite } from "../../services/equipment.service";

export default function ClientReportForm() {
  const navigate = useNavigate();

  const [sites, setSites] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [form, setForm] = useState({
    site: "",
    titre: "",
    description: "",
    priorite: "normal",
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    async function loadSites() {
      try {
        const response = await getMySites();
        setSites(response.data || []);
      } catch (error) {
        setFeedback({
          type: "danger",
          message:
            error.response?.data?.message ||
            "Erreur lors du chargement de vos sites.",
        });
      } finally {
        setLoading(false);
      }
    }

    loadSites();
  }, []);

  useEffect(() => {
    let active = true;
    async function loadEquipment() {
      if (!form.site) {
        setEquipments([]);
        return;
      }
      try {
        const response = await getEquipmentBySite(form.site);
        if (active) setEquipments(response.data || []);
      } catch (error) {
        if (active) {
          setEquipments([]);
          setFeedback({
            type: "danger",
            message: error.response?.data?.message || "Impossible de charger les équipements du site.",
          });
        }
      }
    }
    loadEquipment();
    return () => { active = false; };
  }, [form.site]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
      ...(event.target.name === "site" ? { equipement: "" } : {}),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback({ type: "", message: "" });

    const titre = form.titre.trim();
    const description = form.description.trim();

    if (!form.site || titre.length < 3 || description.length < 5) {
      setFeedback({
        type: "danger",
        message:
          "Choisissez un site, saisissez un titre d’au moins 3 caractères et une description d’au moins 5 caractères.",
      });
      return;
    }

    try {
      setSubmitting(true);

      await createIntervention({
        site: form.site,
        titre,
        description,
        priorite: form.priorite,
        ...(form.equipement ? { equipement: form.equipement } : {}),
      });

      setFeedback({
        type: "success",
        message: "Votre panne a été signalée.",
      });

      setForm({ site: "", titre: "", description: "", priorite: "normal", equipement: "" });
    } catch (error) {
      setFeedback({
        type: "danger",
        message:
          error.response?.data?.message ||
          "Erreur lors de la création du signalement.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell page-shell-narrow">
      <header className="page-header">
        <div>
          <p className="eyebrow">Nouvelle demande</p>
          <h1 className="page-title">Signaler une panne</h1>
          <p className="page-subtitle">Décrivez le problème et indiquez le site concerné.</p>
        </div>
        <Link to="/client" className="ui-button ui-button-quiet">
          Retour au tableau de bord
        </Link>
      </header>

      {feedback.message && (
        <div className={`ui-alert ui-alert-${feedback.type}`} role="status">
          {feedback.message}
          {feedback.type === "success" && (
            <button
              type="button"
              className="ui-button ui-button-outline min-h-9 px-3 py-2 text-xs"
              onClick={() => navigate("/client")}
            >
              Terminer
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="ui-card grid min-h-48 place-content-center justify-items-center gap-3 text-sm text-slate-500">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement" />
          Chargement de vos sites…
        </div>
      ) : sites.length === 0 ? (
        <div className="ui-alert ui-alert-warning">
          <span>Vous devez créer un site avant de signaler une panne.</span>
          <Link to="/client/sites" className="font-bold underline underline-offset-2">
            Gérer mes sites
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="ui-card max-w-3xl space-y-5">
          <div>
            <label htmlFor="site" className="ui-label">
              Site concerné
            </label>
            <select
              id="site"
              name="site"
              className="ui-input"
              value={form.site}
              onChange={handleChange}
              required
            >
              <option value="">-- Choisir un de mes sites --</option>
              {sites.map((site) => (
                <option key={site._id} value={site._id}>
                  {site.nom} — {site.secteur?.libelle || "Secteur inconnu"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="titre" className="ui-label">
              Titre de la panne
            </label>
            <input
              id="titre"
              name="titre"
              className="ui-input"
              value={form.titre}
              onChange={handleChange}
              minLength={3}
              required
            />
          </div>

          <div>
            <label htmlFor="equipment" className="ui-label">Équipement concerné (facultatif)</label>
            <select
              id="equipment"
              name="equipement"
              className="ui-input"
              value={form.equipement || ""}
              onChange={handleChange}
              disabled={!form.site || equipments.length === 0}
            >
              <option value="">Aucun équipement sélectionné</option>
              {equipments.map((item) => (
                <option key={item._id} value={item._id}>{item.nom} · {item.reference || item.numeroSerie || "Sans référence"}</option>
              ))}
            </select>
            {form.site && equipments.length === 0 && <p className="mt-1 text-xs text-slate-500">Aucun équipement enregistré sur ce site.</p>}
          </div>

          <div>
            <label htmlFor="description" className="ui-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className="ui-input min-h-32 resize-y"
              rows={4}
              value={form.description}
              onChange={handleChange}
              minLength={5}
              required
            />
          </div>

          <div>
            <label htmlFor="priorite" className="ui-label">
              Priorité
            </label>
            <select
              id="priorite"
              name="priorite"
              className="ui-input"
              value={form.priorite}
              onChange={handleChange}
            >
              <option value="low">Faible</option>
              <option value="normal">Normale</option>
              <option value="high">Élevée</option>
              <option value="critical">Critique</option>
            </select>
            <p className="mt-1 text-xs text-slate-500">
              La priorité aide les techniciens à organiser les interventions proches.
            </p>
          </div>

          <button
            type="submit"
            className="ui-button ui-button-primary"
            disabled={submitting}
          >
            {submitting ? "Envoi…" : "Signaler la panne"}
          </button>
        </form>
      )}
    </main>
  );
}
