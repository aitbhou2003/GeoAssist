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
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Espace client</p>
          <h1 className="page-title">Bonjour, {user?.nom || user?.email}</h1>
          <p className="page-subtitle">
            Retrouvez vos sites, vos secteurs et vos demandes au même endroit.
          </p>
        </div>
        <button className="ui-button ui-button-quiet" onClick={logout}>
          <span aria-hidden="true">↗</span> Déconnexion
        </button>
      </header>

      <nav className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Actions client">
        <Link to="/client/sites" className="ui-button ui-button-primary min-h-[58px] justify-start rounded-2xl px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/15" aria-hidden="true">⌖</span>
          Gérer mes sites
        </Link>
        <Link to="/client/interventions/nouveau" className="ui-button ui-button-success min-h-[58px] justify-start rounded-2xl px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/40" aria-hidden="true">＋</span>
          Signaler une panne
        </Link>
        <Link to="/client/interventions" className="ui-button ui-button-quiet min-h-[58px] justify-start rounded-2xl px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-700" aria-hidden="true">≡</span>
          Mes signalements
        </Link>
        <Link to="/client/statistiques" className="ui-button ui-button-quiet min-h-[58px] justify-start rounded-2xl px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime-100 text-lime-700" aria-hidden="true">↗</span>
          Mes statistiques
        </Link>
      </nav>

      <section className="ui-card p-3 sm:p-4">
        <div className="flex flex-col justify-between gap-2 px-2 pb-4 pt-2 sm:flex-row sm:items-end sm:px-3">
          <div>
            <p className="eyebrow">Vue géographique</p>
            <h2 className="section-title">Carte des secteurs et de mes sites</h2>
          </div>
          <p className="text-xs font-medium text-slate-400">Cliquez sur un repère pour modifier un site</p>
        </div>

      {loading && (
        <div className="grid min-h-72 place-content-center justify-items-center gap-3 rounded-2xl bg-slate-50 text-sm text-slate-500">
          <span className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Chargement" />
          <p>Chargement de la carte…</p>
        </div>
      )}

      {error && <div className="ui-alert ui-alert-danger" role="alert">{error}</div>}

      {!loading && !error && (
        <div className="map-frame">
          <ClientMap secteurs={secteurs} sites={sites} onEditSite={openSiteForEdit} />
        </div>
      )}
      </section>
    </main>
  );
}

export default ClientDashboard;
