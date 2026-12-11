
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login";
import ClientDashboard from "../pages/client/ClientDashboard";
import TechnicienDashboard from "../pages/technicien/TechnicienDashboard";

import ProtectedRoute from "./ProtectedRoute";

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute allowedRoles={["client"]} />}>
        <Route path="/client" element={<ClientDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["technicien"]} />}>
        <Route path="/technicien" element={<TechnicienDashboard />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
