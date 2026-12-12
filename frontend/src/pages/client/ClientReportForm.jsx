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
    <div className="container p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Signaler une panne</h2>
        <Link to="/client" className="btn btn-outline-secondary">
          Retour au tableau de bord
        </Link>
      </div>

      {feedback.message && (
        <div className={`alert alert-${feedback.type}`}>
          {feedback.message}
          {feedback.type === "success" && (
            <button
              type="button"
              className="btn btn-sm btn-outline-success ms-3"
              onClick={() => navigate("/client")}
            >
              Terminer
            </button>
          )}
        </div>
      )}

      {loading ? (
        <p>Chargement de vos sites…</p>
      ) : sites.length === 0 ? (
        <div className="alert alert-warning">
          Vous devez créer un site avant de signaler une panne.
          <Link to="/client/sites" className="alert-link ms-2">
            Gérer mes sites
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card card-body shadow-sm">
          <div className="mb-3">
            <label htmlFor="site" className="form-label">
              Site concerné
            </label>
            <select
              id="site"
              name="site"
              className="form-select"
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

          <div className="mb-3">
            <label htmlFor="titre" className="form-label">
              Titre de la panne
            </label>
            <input
              id="titre"
              name="titre"
              className="form-control"
              value={form.titre}
              onChange={handleChange}
              minLength={3}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className="form-control"
              rows={4}
              value={form.description}
              onChange={handleChange}
              minLength={5}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary align-self-start"
            disabled={submitting}
          >
            {submitting ? "Envoi…" : "Signaler la panne"}
          </button>
        </form>
      )}
    </div>
  );
}