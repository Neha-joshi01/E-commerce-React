import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./AdminLayout.css";

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  //  dropdown
  const [showDropdown, setShowDropdown] = useState(false);
  const dropRef = useRef(null);

  //  active tab from URL (?tab=Users / Dashboard / Products)
  const activeTab = useMemo(() => {
    const sp = new URLSearchParams(location.search);
    return sp.get("tab") || "Dashboard";
  }, [location.search]);

  //  get logged-in user from localStorage
  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const displayName = storedUser?.full_name || storedUser?.name || "Admin";
  const email = storedUser?.email || "";
  const avatarLetter = (email?.charAt(0) || "A").toUpperCase();

  //  keep current query params (q/role/page/sort...) but change tab
  const goTab = (tab) => {
    const sp = new URLSearchParams(location.search);
    sp.set("tab", tab);
    navigate(`/admin-dashboard?${sp.toString()}`, { replace: false });
  };

  //  outside click close dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  //  logout
  const onLogout = () => {
    setShowDropdown(false);
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="al-page">
      {/*  Top Header */}
      <header className="al-header">
        {/* Left Logo */}
        <div className="al-brand" onClick={() => goTab("Dashboard")}>
          <img src="/logo.svg" alt="Logo" className="al-logo" />
        </div>

        {/* Right Profile */}
        <div className="al-profile" ref={dropRef}>
          <div className="al-avatar" onClick={() => setShowDropdown((s) => !s)}>
            {storedUser?.profile_image ? (
              <img src={storedUser.profile_image} alt="Profile" className="al-avatarImg" />
            ) : (
              <span className="al-avatarLetter">{avatarLetter}</span>
            )}
          </div>

          {showDropdown && (
            <div className="al-dropdown">
              <button
                type="button"
                onClick={() => {
                  setShowDropdown(false);
                  alert(`${displayName}\n${email}`);
                }}
              >
                Profile
              </button>

              <button type="button" onClick={onLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/*  Body */}
      <div className="al-body">
        {/*  Left Sidebar */}
        <aside className="al-sidebar">
          <button
            className={`al-navItem ${activeTab === "Dashboard" ? "active" : ""}`}
            onClick={() => goTab("Dashboard")}
          >
            Dashboard
          </button>

          <button
            className={`al-navItem ${activeTab === "Users" ? "active" : ""}`}
            onClick={() => goTab("Users")}
          >
            Users
          </button>

          <button
            className={`al-navItem ${activeTab === "Products" ? "active" : ""}`}
            onClick={() => goTab("Products")}
          >
            Products
          </button>
        </aside>

        {/*  Main Content */}
        <main className="al-main">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;