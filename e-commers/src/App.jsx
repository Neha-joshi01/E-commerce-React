// import React, { useMemo } from "react";
// import { Routes, Route, useLocation, Navigate } from "react-router-dom";

// import Navbar from "./components/Navbar";
// import Home from "./pages/Home";
// import Signup from "./pages/Signup";
// import Login from "./pages/Login";
// import Dashboard from "./pages/Dashboard";
// import AdminDashboard from "./pages/AdminDashboard";
// import ForgotPassword from "./pages/ForgotPassword";
// import ResetPassword from "./pages/ResetPassword";
// import AdminRoute from "./routes/AdminRoute";
// import UserDetails from "./components/admin/UserDetails";

// // ✅ FIXED IMPORT PATH (change here)
// import EmployeeDetails from "./components/admin/EmployeeDetails";

// const App = () => {
//   const location = useLocation();

//   const token = localStorage.getItem("access_token");

//   const role = useMemo(() => {
//     try {
//       const u = JSON.parse(localStorage.getItem("user") || "null");
//       return (u?.role || "").toLowerCase();
//     } catch {
//       return "";
//     }
//   }, [token]);

//   const defaultRedirect = role === "admin" ? "/admin-dashboard" : "/dashboard";

//   // hide navbar for dashboard, admin dashboard, and employee details page
//   const hideNavbar =
//     location.pathname === "/dashboard" ||
//     location.pathname === "/admin-dashboard" ||
//     location.pathname.startsWith("/admin/employees/");
//     location.pathname.startsWith("/admin/users/");

//   return (
//     <>
//       {!hideNavbar && <Navbar />}

//       <Routes>
//         {/* Public Routes */}
//         <Route
//           path="/"
//           element={token ? <Navigate to={defaultRedirect} replace /> : <Home />}
//         />

//         <Route
//           path="/signup"
//           element={token ? <Navigate to={defaultRedirect} replace /> : <Signup />}
//         />

//         <Route
//           path="/login"
//           element={token ? <Navigate to={defaultRedirect} replace /> : <Login />}
//         />

//         <Route path="/forgot-password" element={<ForgotPassword />} />
//         <Route path="/reset-password" element={<ResetPassword />} />

//         {/* User Dashboard */}
//         <Route path="/dashboard" element={<Dashboard />} />

//         {/*  Admin Protected Routes */}
//         <Route path="/admin-dashboard" element={<AdminDashboard />} />
//         <Route path="/admin/employees/:userId" element={<EmployeeDetails />} />
//         <Route path="/admin/users/:userId" element={<UserDetails />} />

//         {/* Fallback */}
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </>
//   );
// };

// export default App;
import React, { useMemo } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminRoute from "./routes/AdminRoute";

import EmployeeDetails from "./components/admin/EmployeeDetails";
import UserDetails from "./components/admin/UserDetails";
import ProductDetails from "./components/admin/ProductDetails";

const App = () => {
  const location = useLocation();

  const token = localStorage.getItem("access_token");

  const role = useMemo(() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      return (u?.role || "").toLowerCase();
    } catch {
      return "";
    }
  }, [token]);

  const defaultRedirect = role === "admin" ? "/admin-dashboard" : "/dashboard";

  //  hide Navbar on dashboard + all admin pages
  const hideNavbar =
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/admin");

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={token ? <Navigate to={defaultRedirect} replace /> : <Home />}
        />

        <Route
          path="/signup"
          element={token ? <Navigate to={defaultRedirect} replace /> : <Signup />}
        />

        <Route
          path="/login"
          element={token ? <Navigate to={defaultRedirect} replace /> : <Login />}
        />

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* User Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />

        {/*  Admin Protected Routes */}
        <Route element={<AdminRoute />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/employees/:userId" element={<EmployeeDetails />} />
          <Route path="/admin/users/:userId" element={<UserDetails />} />
          <Route path="/admin/products/:id" element={<ProductDetails />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default App;