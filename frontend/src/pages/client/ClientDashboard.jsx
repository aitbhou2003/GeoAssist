
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth";

import { getActiveSecteurs } from "../../services/secteur.service";
import { getMySites } from "../../services/site.service";

import SecteurList from "../../components/client/SecteurList";
import SiteList from "../../components/client/SiteList";
import Loading from "../../components/common/Loading";

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [secteurs, setSecteurs] = useState([]);
  const [sites, setSites] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setError("");

       const secteursResponse = await getActiveSecteurs()
       const sitesResponse = await getMySites()

        setSecteurs(secteursResponse.data);
        setSites(sitesResponse.data);
      } catch (error) {
        console.error(error);

        setError(
          error.response?.data?.message ||
          "Impossible de charger les données."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h1>Bienvenue {user?.nom}</h1>
          <p className="text-muted">
            Votre espace client GeoAssist
          </p>
        </div>

        <button
          className="btn btn-danger"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <div className="alert alert-danger">
          {error}
        </div>
      ) : (
        <>
          <section className="mb-5">
            <h3 className="mb-3">Secteurs actifs</h3>
            <SecteurList secteurs={secteurs} />
          </section>

          <section>
            <h3 className="mb-3">Mes sites</h3>
            <SiteList sites={sites} />
          </section>
        </>
      )}
    </div>
  );
}
