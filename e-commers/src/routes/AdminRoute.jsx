import React, { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const AdminRoute = () => {
  const { user } = useContext(AuthContext);

  // Your app is using access_token now
  const token = localStorage.getItem("access_token");

  if (!token) return <Navigate to="/login" replace />;

  const role = (user?.role || "").toLowerCase();
  if (role !== "admin") return <Navigate to="/dashboard" replace />;

  return <Outlet />;
};

export default AdminRoute;