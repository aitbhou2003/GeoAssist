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
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-1">Gestion de mes sites</h2>
          <p className="text-muted mb-0">
            Cliquez sur la carte pour définir la position [longitude, latitude]
          </p>
        </div>
        <Link to="/client" className="btn btn-outline-secondary">
          Retour au tableau de bord
        </Link>
      </div>

      {feedback.message && (
        <div className={`alert alert-${feedback.type}`}>{feedback.message}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <h5 className="card-title mb-3">
                {editingSite
                  ? `Modifier : ${editingSite.nom}`
                  : "Créer un site"}
              </h5>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="mb-3">
                  <label className="form-label fw-semibold small">
                    Nom du site
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.nom ? "is-invalid" : ""}`}
                    placeholder="Ex: Entrepôt Benguerir"
                    {...register("nom")}
                  />
                  {errors.nom && (
                    <div className="invalid-feedback">{errors.nom.message}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">
                    Adresse
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.adresse ? "is-invalid" : ""}`}
                    placeholder="Ex: Avenue Mohammed VI"
                    {...register("adresse")}
                  />
                  {errors.adresse && (
                    <div className="invalid-feedback">
                      {errors.adresse.message}
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold small">
                    Secteur actif
                  </label>
                  <select
                    className={`form-select ${errors.secteur ? "is-invalid" : ""}`}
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
                    <div className="invalid-feedback">
                      {errors.secteur.message}
                    </div>
                  )}
                </div>

                <div className="mb-3 p-2 bg-light rounded border small">
                  <strong>Position sélectionnée :</strong>
                  <div className="text-muted">
                    {selectedPosition
                      ? `Lng: ${selectedPosition.lng} | Lat: ${selectedPosition.lat}`
                      : "Cliquez sur la carte à droite"}
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {editingSite ? "Enregistrer" : "Créer le site"}
                  </button>
                  {editingSite && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={handleCancelEdit}
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          {loading ? (
            <div className="text-center p-5">Chargement de la carte...</div>
          ) : (
            <ClientMap
              secteurs={secteurs}
              sites={sites}
              selectedPosition={selectedPosition}
              onSelectPosition={setSelectedPosition}
              onEditSite={handleEdit}
            />
          )}
        </div>
      </div>

      <div className="card shadow-sm border-0 mt-4">
        <div className="card-body">
          <h5 className="mb-3">Mes sites ({sites.length})</h5>
          {sites.length === 0 ? (
            <div className="alert alert-light border mb-0">
              Aucun site enregistré.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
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
                      <td className="fw-semibold">{site.nom}</td>
                      <td>{site.adresse}</td>
                      <td>
                        <span className="badge bg-primary">
                          {site.secteur?.libelle || "N/A"}
                        </span>
                      </td>
                      <td className="small text-muted">
                        {site.location?.coordinates?.join(", ")}
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-primary"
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
        </div>
      </div>
    </div>
  );
}
