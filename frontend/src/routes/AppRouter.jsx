import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import ClientDashboard from "../pages/client/ClientDashboard";
import TechnicienDashboard from "../pages/technicien/TechnicienDashboard";

import ProtectedRoute from "./ProtectedRoute";
import ClientSites from "../pages/client/ClientSites";
import ClientReportForm from "../pages/client/ClientReportForm";
import ClientInterventions from "../pages/client/ClientInterventions";
import ClientInterventionDetails from "../pages/client/ClientInterventionDetails";
import TechnicianInterventionDetails from "../pages/technicien/TechnicianInterventionDetails";
import ClientStatistics from "../pages/client/ClientStatistics";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute allowedRoles={["client"]} />}>
        <Route path="/client" element={<ClientDashboard />} />
        <Route path="/client/sites" element={<ClientSites />} />
        <Route
          path="/client/interventions/nouveau"
          element={<ClientReportForm />}
        />
        <Route path="/client/interventions" element={<ClientInterventions />} />
        <Route
          path="/client/interventions/:id"
          element={<ClientInterventionDetails />}
        />
        <Route path="/client/statistiques" element={<ClientStatistics />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["technicien"]} />}>
        <Route path="/technicien" element={<TechnicienDashboard />} />
        <Route
          path="/technicien/interventions/:id"
          element={<TechnicianInterventionDetails />}
        />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
