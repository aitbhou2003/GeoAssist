
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
          <h1>Client Dashboard</h1>
          <p>Bienvenue {user?.nom} dans votre espace client.</p>
        </div>

        <button
          className="btn btn-danger"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </div>
    </div>
  );
}
