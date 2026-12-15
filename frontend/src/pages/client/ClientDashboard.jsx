import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ClientMap from "../../components/client/ClientMap";
import { getActiveSecteurs } from "../../services/secteur.service";
import { getMySites } from "../../services/site.service";
import { useAuth } from "../../context/useAuth";

function ClientDashboard() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

function openSiteForEdit(site) {
  navigate("/client/sites", {
    state: { editSiteId: site._id },
  });
}

  const [secteurs, setSecteurs] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMapData() {
      try {
        setLoading(true);
        setError("");

        const secteursResponse = await getActiveSecteurs();
        const sitesResponse = await getMySites();

        setSecteurs(secteursResponse.data);
        setSites(sitesResponse.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Erreur lors du chargement de la carte",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMapData();
  }, []);

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Mon espace client</h2>
          <p className="text-muted mb-0">
            Bienvenue {user?.nom || user?.email}
          </p>
        </div>

        <div className="d-flex gap-2">
          <Link to="/client/sites" className="btn btn-primary">
            Gérer mes sites
          </Link>
          <button className="btn btn-outline-danger" onClick={logout}>
            Déconnexion
          </button>
          <Link to="/client/interventions/nouveau" className="btn btn-success">
            Signaler une panne
          </Link>
          <Link to="/client/interventions" className="btn btn-outline-primary">
            Mes signalements
          </Link>
          <Link to="/client/statistiques" className="btn btn-outline-success">
            Mes statistiques
          </Link>
        </div>
      </div>

      <h4 className="mb-3">Carte des secteurs et de mes sites</h4>

      {loading && (
        <div className="text-center p-5">
          <div className="spinner-border" role="status" />
          <p>Chargement de la carte...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && <ClientMap secteurs={secteurs} sites={sites}  onEditSite={openSiteForEdit}
/>}
    </div>
  );
}

export default ClientDashboard;
