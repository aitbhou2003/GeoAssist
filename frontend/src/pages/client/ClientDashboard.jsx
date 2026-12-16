import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ClientMap from "../../components/client/ClientMap";
import { getActiveSecteurs } from "../../services/secteur.service";
import { getMySites } from "../../services/site.service";
import { useAuth } from "../../context/useAuth";
import NotificationCenter from "../../components/common/NotificationCenter";
import { getClientSlaSummary } from "../../services/intervention.service";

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
  const [slaSummary, setSlaSummary] = useState(null);
  const [slaError, setSlaError] = useState("");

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

  useEffect(() => {
    getClientSlaSummary()
      .then((response) => setSlaSummary(response.data))
      .catch((err) => setSlaError(err.response?.data?.message || "Impossible de charger les indicateurs SLA."));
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
        <div className="flex items-center gap-2">
          <NotificationCenter />
          <button className="ui-button ui-button-quiet" onClick={logout}>
            <span aria-hidden="true">↗</span> Déconnexion
          </button>
        </div>
      </header>

      <nav className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Actions client">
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
        <Link to="/client/equipements" className="ui-button ui-button-quiet min-h-[58px] justify-start rounded-2xl px-5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700" aria-hidden="true">⚙</span>
          Mes équipements
        </Link>
      </nav>

      {slaError ? (
        <div className="ui-alert ui-alert-warning mb-7" role="status">{slaError}</div>
      ) : slaSummary && (
        <section className="ui-card mb-7">
          <div className="mb-5">
            <p className="eyebrow">Respect des engagements</p>
            <h2 className="section-title">Suivi SLA de mes interventions</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-2xl bg-slate-50 p-4"><p className="ui-label">Interventions ouvertes</p><strong className="text-2xl text-ink-950">{slaSummary.open}</strong></div>
            <div className="rounded-2xl bg-rose-50 p-4"><p className="ui-label">Actuellement en retard</p><strong className="text-2xl text-rose-800">{slaSummary.currentlyOverdue}</strong></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="ui-label">Réponse moyenne</p><strong className="text-2xl text-ink-950">{slaSummary.averageResponseMinutes === null ? "—" : `${Math.round(slaSummary.averageResponseMinutes)} min`}</strong></div>
            <div className="rounded-2xl bg-slate-50 p-4"><p className="ui-label">Résolution moyenne</p><strong className="text-2xl text-ink-950">{slaSummary.averageResolutionHours === null ? "—" : `${slaSummary.averageResolutionHours.toFixed(1)} h`}</strong></div>
            <div className="rounded-2xl bg-emerald-50 p-4"><p className="ui-label">Résolutions dans le SLA</p><strong className="text-2xl text-emerald-800">{slaSummary.resolutionComplianceRate === null ? "—" : `${Math.round(slaSummary.resolutionComplianceRate * 100)}%`}</strong></div>
          </div>
        </section>
      )}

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
