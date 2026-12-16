/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/immutability */
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Link } from "react-router-dom";
import ClientMap from "../../components/client/ClientMap";
import { getActiveSecteurs } from "../../services/secteur.service";
import {
  createSite,
  getMySites,
  updateSite,
} from "../../services/site.service";
import { siteSchema } from "../../validations/site.validation";
import {useLocation, useNavigate } from "react-router-dom";

export default function ClientSites() {
  const [secteurs, setSecteurs] = useState([]);
  const [sites, setSites] = useState([]);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [editingSite, setEditingSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const location = useLocation();
const navigate = useNavigate();

useEffect(() => {
  const editSiteId = location.state?.editSiteId;

  if (!editSiteId || loading) return;

  const site = sites.find((item) => item._id === editSiteId);

  if (site) {
    handleEdit(site);
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }

}, [location, loading, sites, navigate]);


  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(siteSchema),
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [secteursRes, sitesRes] = await Promise.all([
        getActiveSecteurs(),
        getMySites(),
      ]);
      setSecteurs(secteursRes.data);
      setSites(sitesRes.data);
    } catch (err) {
      setFeedback({
        type: "danger",
        message: err.response?.data?.message || "Erreur lors du chargement",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await loadData();
    };

    fetchData();
  }, []);

  const handleEdit = (site) => {
    setEditingSite(site);
    setFeedback({ type: "", message: "" });
    reset({
      nom: site.nom,
      adresse: site.adresse,
      secteur: site.secteur?._id || site.secteur,
    });
    if (site.location?.coordinates?.length === 2) {
      setSelectedPosition({
        lng: site.location.coordinates[0],
        lat: site.location.coordinates[1],
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingSite(null);
    setSelectedPosition(null);
    reset({ nom: "", adresse: "", secteur: "" });
  };

  const onSubmit = async (data) => {
    setFeedback({ type: "", message: "" });

    if (!selectedPosition) {
      setFeedback({
        type: "danger",
        message: "Veuillez cliquer sur la carte pour placer le site.",
      });
      return;
    }

    try {
      if (editingSite) {
        const payload = {
          nom: data.nom,
          adresse: data.adresse,
        };

        const oldSecteurId = editingSite.secteur?._id || editingSite.secteur;
        if (data.secteur !== oldSecteurId) {
          payload.secteur = data.secteur;
        }

        const [oldLng, oldLat] = editingSite.location.coordinates;
        if (
          selectedPosition.lng !== oldLng ||
          selectedPosition.lat !== oldLat
        ) {
          payload.location = {
            type: "Point",
            coordinates: [selectedPosition.lng, selectedPosition.lat],
          };
        }

        await updateSite(editingSite._id, payload);
        setFeedback({ type: "success", message: "Site modifié avec succès." });
      } else {
        await createSite({
          nom: data.nom,
          adresse: data.adresse,
          secteur: data.secteur,
          location: {
            type: "Point",
            coordinates: [selectedPosition.lng, selectedPosition.lat],
          },
        });
        setFeedback({ type: "success", message: "Site créé avec succès." });
      }

      handleCancelEdit();
      await loadData();
    } catch (err) {
      setFeedback({
        type: "danger",
        message:
          err.response?.data?.message || "Erreur lors de l'enregistrement",
      });
    }
  };

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Votre implantation</p>
          <h1 className="page-title">Gestion de mes sites</h1>
          <p className="page-subtitle">
            Cliquez dans un secteur sur la carte pour placer ou déplacer un site.
          </p>
        </div>
        <Link to="/client" className="ui-button ui-button-quiet">
          Retour au tableau de bord
        </Link>
      </header>

      {feedback.message && (
        <div className={`ui-alert ui-alert-${feedback.type}`} role="status">{feedback.message}</div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(19rem,0.36fr)_minmax(0,0.64fr)]">
        <section className="ui-card">
              <div className="mb-6">
                <p className="eyebrow">{editingSite ? "Modification" : "Nouvel emplacement"}</p>
                <h2 className="section-title">
                {editingSite
                  ? `Modifier : ${editingSite.nom}`
                  : "Créer un site"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Complétez les informations, puis choisissez un point dans le secteur correspondant.
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div>
                  <label className="ui-label">
                    Nom du site
                  </label>
                  <input
                    type="text"
                    className={`ui-input ${errors.nom ? "ui-input-error" : ""}`}
                    placeholder="Ex: Entrepôt Benguerir"
                    {...register("nom")}
                  />
                  {errors.nom && (
                    <span className="ui-field-error">{errors.nom.message}</span>
                  )}
                </div>

                <div>
                  <label className="ui-label">
                    Adresse
                  </label>
                  <input
                    type="text"
                    className={`ui-input ${errors.adresse ? "ui-input-error" : ""}`}
                    placeholder="Ex: Avenue Mohammed VI"
                    {...register("adresse")}
                  />
                  {errors.adresse && (
                    <span className="ui-field-error">
                      {errors.adresse.message}
                    </span>
                  )}
                </div>

                <div>
                  <label className="ui-label">
                    Secteur actif
                  </label>
                  <select
                    className={`ui-input ${errors.secteur ? "ui-input-error" : ""}`}
                    {...register("secteur")}
                  >
                    <option value="">-- Choisir un secteur actif --</option>
                    {secteurs.map((sec) => (
                      <option key={sec._id} value={sec._id}>
                        {sec.libelle} ({sec.code})
                      </option>
                    ))}
                  </select>
                  {errors.secteur && (
                    <span className="ui-field-error">
                      {errors.secteur.message}
                    </span>
                  )}
                </div>

                <div className="map-hint">
                  <strong className="block text-xs uppercase tracking-wide">Position sélectionnée</strong>
                  <div className="mt-1 text-brand-700">
                    {selectedPosition
                      ? `Lng: ${selectedPosition.lng} | Lat: ${selectedPosition.lat}`
                      : "Cliquez sur la carte à droite"}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    className="ui-button ui-button-primary"
                    disabled={isSubmitting}
                  >
                    {editingSite ? "Enregistrer" : "Créer le site"}
                  </button>
                  {editingSite && (
                    <button
                      type="button"
                      className="ui-button ui-button-quiet"
                      onClick={handleCancelEdit}
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </form>
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between gap-3 px-1">
            <div>
              <p className="eyebrow">Carte interactive</p>
              <h2 className="section-title">Emplacement du site</h2>
            </div>
            <span className="hidden text-xs font-medium text-slate-400 sm:block">Zoom avec la molette</span>
          </div>
          {loading ? (
            <div className="ui-card grid min-h-80 place-content-center justify-items-center gap-3 text-sm text-slate-500">
              <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement" />
              Chargement de la carte…
            </div>
          ) : (
            <div className="map-frame">
              <ClientMap
                secteurs={secteurs}
                sites={sites}
                selectedPosition={selectedPosition}
                onSelectPosition={setSelectedPosition}
                onEditSite={handleEdit}
              />
            </div>
          )}
        </section>
      </div>

      <section className="ui-card mt-7">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Répertoire</p>
              <h2 className="section-title">Mes sites</h2>
            </div>
            <span className="ui-badge">{sites.length} site{sites.length > 1 ? "s" : ""}</span>
          </div>
          {sites.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
              <p className="font-semibold text-ink-950">Aucun site enregistré</p>
              <p className="mt-1 text-sm text-slate-500">Créez votre premier site à l’aide du formulaire et de la carte.</p>
            </div>
          ) : (
            <div className="ui-table-wrap">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>Nom</th>
                    <th>Adresse</th>
                    <th>Secteur</th>
                    <th>Coordonnées [Lng, Lat]</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sites.map((site) => (
                    <tr key={site._id}>
                      <td className="font-semibold text-ink-950">{site.nom}</td>
                      <td>{site.adresse}</td>
                      <td>
                        <span className="ui-badge">
                          {site.secteur?.libelle || "N/A"}
                        </span>
                      </td>
                      <td className="text-xs text-slate-500">
                        {site.location?.coordinates?.join(", ")}
                      </td>
                      <td className="text-right">
                        <button
                          className="ui-button ui-button-outline min-h-9 px-3 py-2 text-xs"
                          onClick={() => handleEdit(site)}
                        >
                          Modifier
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>
    </main>
  );
}
