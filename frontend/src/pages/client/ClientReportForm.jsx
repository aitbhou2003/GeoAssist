import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMySites } from "../../services/site.service";
import { createIntervention } from "../../services/intervention.service";

export default function ClientReportForm() {
  const navigate = useNavigate();

  const [sites, setSites] = useState([]);
  const [form, setForm] = useState({
    site: "",
    titre: "",
    description: "",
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

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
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
      });

      setFeedback({
        type: "success",
        message: "Votre panne a été signalée.",
      });

      setForm({ site: "", titre: "", description: "" });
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
