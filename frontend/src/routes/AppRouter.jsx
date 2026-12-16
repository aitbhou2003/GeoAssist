import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import Loading from "../components/common/Loading";

const Login = lazy(() => import("../pages/auth/Login"));
const ClientDashboard = lazy(() => import("../pages/client/ClientDashboard"));
const ClientSites = lazy(() => import("../pages/client/ClientSites"));
const ClientReportForm = lazy(() => import("../pages/client/ClientReportForm"));
const ClientInterventions = lazy(() => import("../pages/client/ClientInterventions"));
const ClientInterventionDetails = lazy(() => import("../pages/client/ClientInterventionDetails"));
const ClientStatistics = lazy(() => import("../pages/client/ClientStatistics"));
const ClientEquipment = lazy(() => import("../pages/client/ClientEquipment"));
const TechnicienDashboard = lazy(() => import("../pages/technicien/TechnicienDashboard"));
const TechnicianInterventionDetails = lazy(() => import("../pages/technicien/TechnicianInterventionDetails"));

export default function AppRouter() {
  return (
    <Suspense fallback={<Loading />}>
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
          <Route path="/client/equipements" element={<ClientEquipment />} />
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
    </Suspense>
  );
}
