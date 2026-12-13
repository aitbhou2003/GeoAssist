import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useState } from "react";
import TechnicienPositionMap from "../../components/technicien/TechnicienPositionMap";
import { updateMyPosition } from "../../services/technicien.service";
import NearbyInterventions from "../../components/technicien/NearbyInterventions";
import TechnicianMissions from "../../components/technicien/TechnicianMissions";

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
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center">
        <div>
          <h1>Technicien Dashboard</h1>
          <p>Bienvenue {user?.nom} dans votre espace technicien.</p>
        </div>

        <button className="btn btn-danger" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
      <section className="card card-body mt-4">
        <h2 className="h5">Ma position</h2>
        <NearbyInterventions initialAvailability={user?.disponible ?? false} />
        <TechnicianMissions />
        <p>
          Utilisez la position du navigateur ou cliquez sur la carte pour la
          choisir.
        </p>

        <div className="d-flex gap-2 mb-3">
          <button
            type="button"
            className="btn btn-outline-primary"
            onClick={getBrowserPosition}
          >
            Utiliser ma position actuelle
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={savePosition}
            disabled={savingPosition || !position}
          >
            {savingPosition ? "Enregistrement…" : "Enregistrer la position"}
          </button>
        </div>

        {positionMessage && <p role="status">{positionMessage}</p>}

        {position && (
          <p className="small text-muted">
            Latitude : {position.lat} · Longitude : {position.lng}
          </p>
        )}

        <TechnicienPositionMap position={position} onSelect={setPosition} />
      </section>
    </div>
  );
}
