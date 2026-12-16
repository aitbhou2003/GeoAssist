import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useState } from "react";
import TechnicienPositionMap from "../../components/technicien/TechnicienPositionMap";
import { updateMyPosition } from "../../services/technicien.service";
import NearbyInterventions from "../../components/technicien/NearbyInterventions";
import TechnicianMissions from "../../components/technicien/TechnicianMissions";
import NotificationCenter from "../../components/common/NotificationCenter";

export default function TechnicienDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [position, setPosition] = useState(null);
  const [savingPosition, setSavingPosition] = useState(false);
  const [positionMessage, setPositionMessage] = useState("");

  function getBrowserPosition() {
    setPositionMessage("");

    if (!navigator.geolocation) {
      setPositionMessage(
        "La géolocalisation n’est pas disponible. Cliquez sur la carte pour choisir votre position.",
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({
          lat: Number(coords.latitude.toFixed(6)),
          lng: Number(coords.longitude.toFixed(6)),
        });
        setPositionMessage("Position du navigateur récupérée.");
      },
      () => {
        setPositionMessage(
          "Accès à la position refusé ou indisponible. Cliquez sur la carte pour choisir votre position.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function savePosition() {
    if (!position) {
      setPositionMessage("Récupérez ou choisissez une position sur la carte.");
      return;
    }

    try {
      setSavingPosition(true);
      setPositionMessage("");

      await updateMyPosition({
        type: "Point",
        coordinates: [position.lng, position.lat],
      });

      setPositionMessage("Votre position a été enregistrée.");
    } catch (error) {
      setPositionMessage(
        error.response?.data?.message ||
          "Impossible d’enregistrer la position.",
      );
    } finally {
      setSavingPosition(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <main className="page-shell">
      <header className="page-header">
        <div>
          <p className="eyebrow">Espace technicien</p>
          <h1 className="page-title">Bonjour, {user?.nom || "Technicien"}</h1>
          <p className="page-subtitle">Gérez votre position, votre disponibilité et vos missions.</p>
        </div>

        <div className="flex items-center gap-2">
          <NotificationCenter />
          <button className="ui-button ui-button-quiet" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,0.92fr)_minmax(22rem,1.08fr)]">
        <section className="ui-card">
          <div className="mb-5">
            <p className="eyebrow">Géolocalisation</p>
            <h2 className="section-title">Ma position</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Utilisez la position du navigateur ou cliquez sur la carte pour la choisir.
            </p>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="ui-button ui-button-quiet"
            onClick={getBrowserPosition}
          >
            Utiliser ma position actuelle
          </button>

          <button
            type="button"
            className="ui-button ui-button-primary"
            onClick={savePosition}
            disabled={savingPosition || !position}
          >
            {savingPosition ? "Enregistrement…" : "Enregistrer la position"}
          </button>
          </div>

          {positionMessage && <p className="ui-alert ui-alert-info" role="status">{positionMessage}</p>}

          {position && (
          <p className="mb-3 text-xs font-medium text-slate-500">
            Latitude : {position.lat} · Longitude : {position.lng}
          </p>
          )}

          <div className="map-frame">
            <TechnicienPositionMap position={position} onSelect={setPosition} />
          </div>
        </section>

        <div className="space-y-6">
          <NearbyInterventions initialAvailability={user?.disponible ?? false} />
          <TechnicianMissions />
        </div>
      </div>
    </main>
  );
}
