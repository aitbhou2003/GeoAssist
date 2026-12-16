import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMySites } from "../../services/site.service";
import {
  createEquipment,
  deleteEquipment,
  getEquipmentBySite,
  updateEquipment,
} from "../../services/equipment.service";

const categories = {
  electricite: "Électricité",
  plomberie: "Plomberie",
  climatisation: "Climatisation",
  informatique: "Informatique",
  autre: "Autre",
};

const states = {
  fonctionnel: "Fonctionnel",
  en_panne: "En panne",
  en_maintenance: "En maintenance",
};

const emptyForm = {
  nom: "",
  reference: "",
  numeroSerie: "",
  categorie: "electricite",
  description: "",
  dateInstallation: "",
  dateFinGarantie: "",
  etat: "fonctionnel",
};

export default function ClientEquipment() {
  const [sites, setSites] = useState([]);
  const [siteId, setSiteId] = useState("");
  const [equipment, setEquipment] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  async function loadEquipment(selectedSiteId = siteId) {
    if (!selectedSiteId) {
      setEquipment([]);
      return;
    }
    const response = await getEquipmentBySite(selectedSiteId);
    setEquipment(response.data || []);
  }

  useEffect(() => {
    async function loadSites() {
      try {
        const response = await getMySites();
        const clientSites = response.data || [];
        setSites(clientSites);
        setSiteId(clientSites[0]?._id || "");
      } catch (error) {
        setFeedback({
          type: "danger",
          message: error.response?.data?.message || "Impossible de charger vos sites.",
        });
      } finally {
        setLoading(false);
      }
    }
    loadSites();
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchEquipment() {
      if (!siteId) {
        setEquipment([]);
        return;
      }
      try {
        const response = await getEquipmentBySite(siteId);
        if (active) setEquipment(response.data || []);
      } catch (error) {
        if (active) {
          setFeedback({
            type: "danger",
            message: error.response?.data?.message || "Impossible de charger les équipements.",
          });
        }
      }
    }
    fetchEquipment();
    return () => { active = false; };
  }, [siteId]);

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function editItem(item) {
    setEditingId(item._id);
    setSiteId(item.site?._id || item.site || "");
    setForm({
      nom: item.nom || "",
      reference: item.reference || "",
      numeroSerie: item.numeroSerie || "",
      categorie: item.categorie || "autre",
      description: item.description || "",
      dateInstallation: item.dateInstallation?.slice(0, 10) || "",
      dateFinGarantie: item.dateFinGarantie?.slice(0, 10) || "",
      etat: item.etat || "fonctionnel",
    });
    setFeedback({ type: "", message: "" });
  }

  async function submit(event) {
    event.preventDefault();
    if (!siteId) return;
    setSaving(true);
    setFeedback({ type: "", message: "" });
    const payload = {
      ...form,
      site: siteId,
      dateInstallation: form.dateInstallation || null,
      dateFinGarantie: form.dateFinGarantie || null,
    };
    try {
      if (editingId) {
        await updateEquipment(editingId, payload);
        setFeedback({ type: "success", message: "Équipement modifié." });
      } else {
        await createEquipment(payload);
        setFeedback({ type: "success", message: "Équipement ajouté." });
      }
      resetForm();
      await loadEquipment(siteId);
    } catch (error) {
      setFeedback({
        type: "danger",
        message: error.response?.data?.message || "Impossible d'enregistrer l'équipement.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function remove(item) {
    if (!window.confirm(`Supprimer l'équipement « ${item.nom} » ?`)) return;
    setFeedback({ type: "", message: "" });
    try {
      await deleteEquipment(item._id);
      setEquipment((current) => current.filter((entry) => entry._id !== item._id));
      setFeedback({ type: "success", message: "Équipement supprimé." });
      if (editingId === item._id) resetForm();
    } catch (error) {
      setFeedback({
        type: "danger",
        message: error.response?.data?.message || "Impossible de supprimer l'équipement.",
      });
    }
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Parc technique</p>
          <h1 className="page-title">Mes équipements</h1>
          <p className="page-subtitle">Gérez les équipements présents sur chacun de vos sites.</p>
        </div>
        <Link to="/client" className="ui-button ui-button-quiet">Retour au tableau de bord</Link>
      </header>

      {feedback.message && <div className={`ui-alert ui-alert-${feedback.type}`} role="status">{feedback.message}</div>}

      {loading ? (
        <div className="ui-card text-sm text-slate-500">Chargement de vos sites…</div>
      ) : sites.length === 0 ? (
        <div className="ui-alert ui-alert-warning">
          <span>Créez un site avant d'ajouter des équipements.</span>
          <Link to="/client/sites" className="font-bold underline">Gérer mes sites</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(19rem,0.38fr)_minmax(0,0.62fr)]">
          <section className="ui-card">
            <label htmlFor="equipment-site" className="ui-label">Site</label>
            <select
              id="equipment-site"
              className="ui-input mb-5"
              value={siteId}
              onChange={(event) => { setSiteId(event.target.value); resetForm(); }}
            >
              {sites.map((site) => <option key={site._id} value={site._id}>{site.nom}</option>)}
            </select>

            <p className="eyebrow">{editingId ? "Modification" : "Nouvel équipement"}</p>
            <h2 className="section-title mb-5">{editingId ? "Modifier l'équipement" : "Ajouter un équipement"}</h2>
            <form className="space-y-4" onSubmit={submit}>
              <div>
                <label className="ui-label" htmlFor="equipment-name">Nom</label>
                <input id="equipment-name" className="ui-input" value={form.nom} onChange={(event) => setForm({ ...form, nom: event.target.value })} minLength={2} required />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="ui-label" htmlFor="equipment-reference">Référence</label>
                  <input id="equipment-reference" className="ui-input" value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} />
                </div>
                <div>
                  <label className="ui-label" htmlFor="equipment-serial">N° de série</label>
                  <input id="equipment-serial" className="ui-input" value={form.numeroSerie} onChange={(event) => setForm({ ...form, numeroSerie: event.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="ui-label" htmlFor="equipment-category">Catégorie</label>
                  <select id="equipment-category" className="ui-input" value={form.categorie} onChange={(event) => setForm({ ...form, categorie: event.target.value })}>
                    {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="ui-label" htmlFor="equipment-state">État</label>
                  <select id="equipment-state" className="ui-input" value={form.etat} onChange={(event) => setForm({ ...form, etat: event.target.value })}>
                    {Object.entries(states).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="ui-label" htmlFor="equipment-installed">Date d'installation</label>
                  <input id="equipment-installed" type="date" className="ui-input" value={form.dateInstallation} onChange={(event) => setForm({ ...form, dateInstallation: event.target.value })} />
                </div>
                <div>
                  <label className="ui-label" htmlFor="equipment-warranty">Fin de garantie</label>
                  <input id="equipment-warranty" type="date" className="ui-input" value={form.dateFinGarantie} onChange={(event) => setForm({ ...form, dateFinGarantie: event.target.value })} />
                </div>
              </div>
              <div>
                <label className="ui-label" htmlFor="equipment-description">Description</label>
                <textarea id="equipment-description" className="ui-input min-h-24 resize-y" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="ui-button ui-button-primary" type="submit" disabled={saving}>{saving ? "Enregistrement…" : editingId ? "Enregistrer" : "Ajouter"}</button>
                {editingId && <button className="ui-button ui-button-quiet" type="button" onClick={resetForm}>Annuler</button>}
              </div>
            </form>
          </section>

          <section className="ui-card">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div><p className="eyebrow">Inventaire du site</p><h2 className="section-title">Équipements enregistrés</h2></div>
              <span className="ui-badge">{equipment.length} équipement{equipment.length === 1 ? "" : "s"}</span>
            </div>
            {equipment.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">Aucun équipement pour ce site.</div>
            ) : (
              <div className="space-y-3">
                {equipment.map((item) => (
                  <article key={item._id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="m-0 text-base font-bold text-ink-950">{item.nom}</h3>
                        <p className="mt-1 text-sm text-slate-500">{categories[item.categorie]}{item.reference ? ` · Réf. ${item.reference}` : ""}</p>
                      </div>
                      <span className="ui-badge">{states[item.etat]}</span>
                    </div>
                    <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                      <div><dt className="ui-label">N° de série</dt><dd>{item.numeroSerie || "—"}</dd></div>
                      <div><dt className="ui-label">Garantie jusqu'au</dt><dd>{item.dateFinGarantie ? new Date(item.dateFinGarantie).toLocaleDateString() : "Non renseignée"}</dd></div>
                    </dl>
                    {item.description && <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" className="ui-button ui-button-quiet min-h-9 px-3 py-2 text-xs" onClick={() => editItem(item)}>Modifier</button>
                      <button type="button" className="ui-button ui-button-danger min-h-9 px-3 py-2 text-xs" onClick={() => remove(item)}>Supprimer</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
