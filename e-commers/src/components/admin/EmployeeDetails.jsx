// import React, { useEffect, useMemo, useState } from "react";
// import { useNavigate, useParams, useLocation } from "react-router-dom";
// import API from "../../api/api";
// import "./EmployeeDetails.css";
// import AdminLayout from "./AdminLayout";

// const defaultPermissions = {
//   can_add_product: false,
//   can_edit_product: false,
//   can_delete_product: false,
//   can_view_product: true,

//   can_add_category: false,
//   can_view_category: true,
//   can_edit_category: false,
//   can_delete_category: false,

//   can_add_subcategory: false,
//   can_view_subcategory: true,
//   can_edit_subcategory: false,
//   can_delete_subcategory: false,

//   can_manage_orders: false,
//   can_manage_delivery_status: false,

//   can_view_payment: false,

//   can_view_users: true,
//   can_update_users: false,
//   can_delete_users: false,
// };

// const permissionFields = [
//   { key: "can_add_product", label: "Can add product" },
//   { key: "can_edit_product", label: "Can edit product" },
//   { key: "can_delete_product", label: "Can delete product" },
//   { key: "can_view_product", label: "Can view product" },

//   { key: "can_add_category", label: "Can add category" },
//   { key: "can_view_category", label: "Can view category" },
//   { key: "can_edit_category", label: "Can edit category" },
//   { key: "can_delete_category", label: "Can delete category" },

//   { key: "can_add_subcategory", label: "Can add subcategory" },
//   { key: "can_view_subcategory", label: "Can view subcategory" },
//   { key: "can_edit_subcategory", label: "Can edit subcategory" },
//   { key: "can_delete_subcategory", label: "Can delete subcategory" },

//   { key: "can_manage_orders", label: "Can manage orders" },
//   { key: "can_manage_delivery_status", label: "Can manage delivery status" },

//   { key: "can_view_payment", label: "Can view payment" },

//   { key: "can_view_users", label: "Can view users" },
//   { key: "can_update_users", label: "Can update users" },
//   { key: "can_delete_users", label: "Can delete users" },
// ];

// //  helper: safely pick values from different backend keys
// const pick = (obj, keys, fallback = "") => {
//   for (const k of keys) {
//     const v = obj?.[k];
//     if (v !== undefined && v !== null && String(v).trim() !== "") return v;
//   }
//   return fallback;
// };

// const EmployeeDetails = () => {
//   const { userId } = useParams();
//   const navigate = useNavigate();
//   const location = useLocation();

//   const backTarget = useMemo(() => {
//     const sp = new URLSearchParams(location.search);
//     return sp.get("back") || "users";
//   }, [location.search]);

//   const [loading, setLoading] = useState(true);
//   const [msg, setMsg] = useState("");

//   const [emp, setEmp] = useState(null);
//   const [perm, setPerm] = useState(defaultPermissions);

//   const [showEdit, setShowEdit] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [editForm, setEditForm] = useState({
//     full_name: "",
//     email: "",
//     role: "employee",
//     is_active: true,
//     phone_number: "",
//     designation: "",
//   });

//   const [editPerm, setEditPerm] = useState(defaultPermissions);

//   //  Back always goes to Users tab
//     //  const goBack = () => {
//     //     const sp = new URLSearchParams(location.search);
//     //     const tab = sp.get("tab"); // Users

//     //     if (tab) {
//     //       navigate(`/admin-dashboard?tab=${encodeURIComponent(tab)}`, { replace: true });
//     //     } else {
//     //       navigate("/admin-dashboard?tab=Users", { replace: true }); // default to Users

//     //     }
//     //   };
//     const goBack = () => {
//   //  keeps ?tab=Users&role=...&q=...&active=...&page=...&sort_by=...&sort_dir=...
//         navigate(`/admin-dashboard${location.search || "?tab=Users"}`, { replace: true });
//       };

//   const fetchDetails = async () => {
//     setLoading(true);
//     setMsg("");

//     try {
     
//       const res = await API.get(`/employee-permissions/employees/${userId}`);

//       const data = res.data || {};
//       console.log("EMP DETAILS API =>", data);

//       const user = data.user || data || {};
//       const employee = data.employee || data.employee_profile || {};
//       const permissions = data.permissions || data.employee_permissions || {};

//       const combined = {
//         id: Number(userId),

//         full_name:
//           pick(user, ["full_name", "name"]) ||
//           pick(employee, ["full_name", "name"]) ||
//           pick(data, ["full_name", "name"], ""),

//         email:
//           pick(user, ["email"]) ||
//           pick(employee, ["email"]) ||
//           pick(data, ["email"], ""),

//         role: pick(user, ["role"], "employee"),

//         is_active: user.is_active ?? data.is_active ?? employee.is_active ?? true,

//         phone_number:
//           pick(user, ["phone_number", "Phone_number"]) ||
//           pick(employee, ["phone_number"]) ||
//           pick(data, ["phone_number", "Phone_number"], ""),

//         designation:
//           pick(user, ["designation", "Designation"]) ||
//           pick(employee, ["designation", "Designation"]) ||
//           pick(data, ["designation", "Designation"], ""),
//       };

//       setEmp(combined);
//       setPerm({ ...defaultPermissions, ...permissions });
//     } catch (err) {
//       setEmp(null);
//       setPerm(defaultPermissions);
//       setMsg(
//         err?.response?.data?.detail ||
//           err?.response?.statusText ||
//           "No employee found."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDetails();
//     // eslint-disable-next-line
//   }, [userId]);
//   useEffect(() => {
//   const onKeyDown = (e) => {
//     if (e.key === "Escape") setShowEdit(false);
//   };

//   if (showEdit) window.addEventListener("keydown", onKeyDown);
//   return () => window.removeEventListener("keydown", onKeyDown);
// }, [showEdit]);
//   const openEdit = () => {
//     if (!emp) return;

//     setEditForm({
//       full_name: emp.full_name || "",
//       email: emp.email || "",
//       role: emp.role || "employee",
//       is_active: emp.is_active ?? true,
//       phone_number: emp.phone_number || "",
//       designation: emp.designation || "",
//     });

//     setEditPerm({ ...defaultPermissions, ...perm });
//     setShowEdit(true);
//   };

//   const closeEdit = () => setShowEdit(false);

//   const onSave = async (e) => {
//     e.preventDefault();
//     if (!emp) return;

//     setSaving(true);
//     setMsg("");

//     try {
//       await API.put(`/admin/users/${emp.id}`, {
//         full_name: editForm.full_name,
//         role: editForm.role,
//         is_active: Boolean(editForm.is_active),
//         phone_number: editForm.phone_number || null,
//         designation: editForm.designation || null,
//       });

//       await API.put(`/employee-permissions/${emp.id}`, { ...editPerm });

//       setShowEdit(false);
//       await fetchDetails();
//       setMsg("Updated ");
//     } catch (err) {
//       setMsg(err?.response?.data?.detail || "Update failed");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const onDelete = async () => {
//     if (!emp) return;
//     if (!window.confirm("Delete this employee user?")) return;

//     setMsg("");
//     try {
//       await API.delete(`/admin/users/${emp.id}`);
//       setMsg("Deleted ");
//       goBack();
//     } catch (err) {
//       setMsg(err?.response?.data?.detail || "Delete failed");
//     }
//   };

//   return (
//     <AdminLayout>
//       <div className="ed-card">
//         <div className="ed-top">
//          <button className="ed-btn ed-outline ed-backBtn" type="button" onClick={goBack}>
//             ←
//           </button>

//           <div className="ed-actions">
//             <button className="ed-btn" type="button" onClick={openEdit} disabled={!emp}>
//               ✏️ 
//             </button>
//             <button className="ed-btn ed-danger" type="button" onClick={onDelete} disabled={!emp}>
//               🗑️ 
//             </button>
//           </div>
//         </div>

//         <h2 className="ed-title">Employee Details</h2>

//         {msg && <div className="ed-msg">{msg}</div>}

//         {loading ? (
//           <div className="ed-loading">Loading...</div>
//         ) : !emp ? (
//           <div className="ed-muted">No employee found.</div>
//         ) : (
//           <>
//             <div className="ed-detailsBox">
//               <div className="ed-detailsGrid">
//                 <div><b>Full Name:</b> {emp.full_name || "-"}</div>
//                 <div><b>Email:</b> {emp.email || "-"}</div>
//                 <div><b>Role:</b> {emp.role || "-"}</div>
//                 <div><b>Active:</b> {String(emp.is_active)}</div>
//                 <div><b>Phone:</b> {emp.phone_number || "-"}</div>
//                 <div><b>Designation:</b> {emp.designation || "-"}</div>
//               </div>
//             </div>

//             <div className="ed-permBox">
//               <div className="ed-permHead">Employee Permissions</div>
//               <div className="ed-permGrid">
//                 {permissionFields.map((p) => (
//                   <label key={p.key} className="ed-check">
//                     <input type="checkbox" checked={!!perm[p.key]} readOnly />
//                     <span>{p.label}</span>
//                   </label>
//                 ))}
//               </div>
//             </div>
//           </>
//         )}

//         {/* {showEdit && (
//           <div className="ed-modalOverlay" onClick={closeEdit}>
//             <div className="ed-modalCard" onClick={(e) => e.stopPropagation()}>
//               <div className="ed-modalHeader">
//                 <h3 className="ed-modalTitle">Edit Employee</h3>
//                 <button className="ed-closeBtn" onClick={closeEdit} type="button">
//                   ✕
//                 </button>
//               </div> */}
//       {showEdit && (
//           <div
//             className="ed-modalOverlay"
//             onClick={closeEdit}          //  outside click closes
//             role="presentation"
//           >
//             <div
//               className="ed-modalCard"
//               onClick={(e) => e.stopPropagation()} // inside click won't close
//               role="dialog"
//               aria-modal="true"
//             >
//           <div className="ed-modalHeader">
//             <h3 className="ed-modalTitle">Edit Employee</h3>

//             <button
//               className="ed-closeBtn"
//               type="button"
//               onClick={closeEdit}     //  X closes
//               title="Close"
//             >
//               ✕
//             </button>
//           </div>

//               <form onSubmit={onSave}>
//                 <input
//                   className="ed-input"
//                   placeholder="Full name"
//                   value={editForm.full_name}
//                   onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
//                 />

//                 <input className="ed-input" placeholder="Email" value={editForm.email} disabled />

//                 <input
//                   className="ed-input"
//                   placeholder="Phone"
//                   value={editForm.phone_number}
//                   onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
//                 />

//                 <input
//                   className="ed-input"
//                   placeholder="Designation"
//                   value={editForm.designation}
//                   onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
//                 />

//                 <div className="ed-row2">
//                   <select
//                     className="ed-input"
//                     value={editForm.role}
//                     onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
//                   >
//                     <option value="employee">employee</option>
//                     <option value="user">user</option>
//                     <option value="admin">admin</option>
//                   </select>

//                   <select
//                     className="ed-input"
//                     value={String(editForm.is_active)}
//                     onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value === "true" })}
//                   >
//                     <option value="true">Active</option>
//                     <option value="false">Inactive</option>
//                   </select>
//                 </div>

//                 <div className="ed-permBox ed-permBoxModal">
//                   <div className="ed-permHead">Employee Permissions</div>
//                   <div className="ed-permGrid">
//                     {permissionFields.map((p) => (
//                       <label key={p.key} className="ed-check">
//                         <input
//                           type="checkbox"
//                           checked={!!editPerm[p.key]}
//                           onChange={(e) =>
//                             setEditPerm((prev) => ({ ...prev, [p.key]: e.target.checked }))
//                           }
//                         />
//                         <span>{p.label}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>

//                 <div className="ed-actions ed-actionsBottom">
//                   <button className="ed-btn ed-outline" type="button" onClick={closeEdit}>
//                     Cancel
//                   </button>
//                   <button className="ed-btn" type="submit" disabled={saving}>
//                     {saving ? "Saving..." : "Save"}
//                   </button>
//                 </div>
//               </form>
//             </div>
//           </div>
//         )}
//       </div>
//     </AdminLayout>
//   );
// };

// export default EmployeeDetails;
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import API from "../../api/api";
import "./EmployeeDetails.css";
import AdminLayout from "./AdminLayout";

const EmployeeDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [emp, setEmp] = useState(null);

  // NEW permission states
  const [allPerms, setAllPerms] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [editSelectedIds, setEditSelectedIds] = useState(new Set());

  const [showEdit, setShowEdit] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
    full_name: "",
    email: "",
    role: "employee",
    is_active: true,
    phone_number: "",
    designation: "",
  });

  const goBack = () => {
    navigate(`/admin-dashboard${location.search || "?tab=Users"}`, {
      replace: true,
    });
  };

  // -------------------------
  // Fetch Employee Details
  // -------------------------
  const fetchDetails = async () => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get(`/admin/users/${userId}`);
      const user = res.data || {};

      setEmp({
        id: userId,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        is_active: user.is_active,
        phone_number: user.phone_number,
        designation: user.designation,
      });
    } catch (err) {
      setMsg("Employee not found");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // Fetch Permission Master + Assigned
  // -------------------------
  const fetchPermissions = async () => {
    try {
      const master = await API.get("/employee-permissions/all");
      setAllPerms(master.data || []);

      const assigned = await API.get(`/employee-permissions/user/${userId}`);
      const ids = assigned.data?.permission_ids || [];

      setSelectedIds(new Set(ids));
      setEditSelectedIds(new Set(ids));
    } catch {
      setAllPerms([]);
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchPermissions();
  }, [userId]);

  // -------------------------
  // Toggle Permission
  // -------------------------
  const togglePerm = (id) => {
    setEditSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // -------------------------
  // Edit Modal
  // -------------------------
  const openEdit = () => {
    if (!emp) return;

    setEditForm({
      full_name: emp.full_name || "",
      email: emp.email || "",
      role: emp.role || "employee",
      is_active: emp.is_active ?? true,
      phone_number: emp.phone_number || "",
      designation: emp.designation || "",
    });

    setEditSelectedIds(new Set(selectedIds));
    setShowEdit(true);
  };

  const closeEdit = () => setShowEdit(false);

  // -------------------------
  // Save
  // -------------------------
  const onSave = async (e) => {
    e.preventDefault();
    if (!emp) return;

    setSaving(true);
    setMsg("");

    try {
      await API.put(`/admin/users/${emp.id}`, {
        full_name: editForm.full_name,
        role: editForm.role,
        is_active: Boolean(editForm.is_active),
        phone_number: editForm.phone_number || null,
        designation: editForm.designation || null,
      });

      // Save permissions
      await API.post("/employee-permissions/set", {
        user_id: emp.id,
        permission_ids: Array.from(editSelectedIds),
      });

      setShowEdit(false);
      await fetchPermissions();
      await fetchDetails();

      setMsg("Updated successfully");
    } catch {
      setMsg("Update failed");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!emp) return;
    if (!window.confirm("Delete this employee user?")) return;

    try {
      await API.delete(`/admin/users/${emp.id}`);
      goBack();
    } catch {
      setMsg("Delete failed");
    }
  };

  return (
    <AdminLayout>
      <div className="ed-card">
        <div className="ed-top">
          <button
            className="ed-btn ed-outline ed-backBtn"
            type="button"
            onClick={goBack}
          >
            ←
          </button>

          <div className="ed-actions">
            <button
              className="ed-btn"
              type="button"
              onClick={openEdit}
              disabled={!emp}
            >
              ✏️
            </button>
            <button
              className="ed-btn ed-danger"
              type="button"
              onClick={onDelete}
              disabled={!emp}
            >
              🗑️
            </button>
          </div>
        </div>

        <h2 className="ed-title">Employee Details</h2>

        {msg && <div className="ed-msg">{msg}</div>}

        {loading ? (
          <div className="ed-loading">Loading...</div>
        ) : !emp ? (
          <div>No employee found</div>
        ) : (
          <>
            <div className="ed-detailsBox">
              <div className="ed-detailsGrid">
                <div><b>Full Name:</b> {emp.full_name}</div>
                <div><b>Email:</b> {emp.email}</div>
                <div><b>Role:</b> {emp.role}</div>
                <div><b>Active:</b> {String(emp.is_active)}</div>
                <div><b>Phone:</b> {emp.phone_number}</div>
                <div><b>Designation:</b> {emp.designation}</div>
              </div>
            </div>

            <div className="ed-permBox">
              <div className="ed-permHead">Employee Permissions</div>

              <div className="ed-permGrid">
                {allPerms.map((p) => (
                  <label key={p.id} className="ed-check">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(p.id)}
                      readOnly
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {showEdit && (
          <div className="ed-modalOverlay" onClick={closeEdit}>
            <div
              className="ed-modalCard"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ed-modalHeader">
                <h3>Edit Employee</h3>
                <button className="ed-closeBtn" onClick={closeEdit}>✕</button>
              </div>

              <form onSubmit={onSave}>
                <input
                  className="ed-input"
                  value={editForm.full_name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, full_name: e.target.value })
                  }
                />

                <input
                  className="ed-input"
                  value={editForm.email}
                  disabled
                />

                <input
                  className="ed-input"
                  value={editForm.phone_number}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phone_number: e.target.value })
                  }
                />

                <input
                  className="ed-input"
                  value={editForm.designation}
                  onChange={(e) =>
                    setEditForm({ ...editForm, designation: e.target.value })
                  }
                />

                <div className="ed-permBox">
                  <div className="ed-permHead">Employee Permissions</div>

                  <div className="ed-permGrid">
                    {allPerms.map((p) => (
                      <label key={p.id} className="ed-check">
                        <input
                          type="checkbox"
                          checked={editSelectedIds.has(p.id)}
                          onChange={() => togglePerm(p.id)}
                        />
                        <span>{p.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="ed-actions">
                  <button
                    className="ed-btn ed-outline"
                    type="button"
                    onClick={closeEdit}
                  >
                    Cancel
                  </button>

                  <button className="ed-btn" type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default EmployeeDetails;