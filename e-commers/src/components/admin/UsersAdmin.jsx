// import React, { useEffect, useRef, useState } from "react";
// import API from "../../api/api";
// import "./UsersAdmin.css";
// import { useNavigate, useSearchParams } from "react-router-dom";

// const UsersAdmin = () => {
//   const navigate = useNavigate();
//   const [sp, setSp] = useSearchParams();

//   const [users, setUsers] = useState([]);

//   // filters
//   const [q, setQ] = useState(sp.get("q") || "");
//   const [debouncedQ, setDebouncedQ] = useState("");
//   const [role, setRole] = useState(sp.get("role") || "employee");
//   const [active, setActive] = useState(sp.get("active") || "");

//   const [page, setPage] = useState(Number(sp.get("page") || 1));
//   const limit = 10;

//   const [total, setTotal] = useState(0);
//   const [msg, setMsg] = useState("");
//   const [loading, setLoading] = useState(false);

//   // modals
//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [showEditModal, setShowEditModal] = useState(false);

//   // action popup
//   const [actionMenu, setActionMenu] = useState({ open: false, x: 0, y: 0, user: null });
//   const menuRef = useRef(null);

//   // excel export
//   const exportExcel = async () => {
//     try {
//       const res = await API.get("/admin/export/users.xlsx", {
//         params: { role, q },
//         responseType: "blob",
//       });

//       const blob = new Blob([res.data], {
//         type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
//       });

//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement("a");
//       a.href = url;
//       a.download = "users.xlsx";
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       window.URL.revokeObjectURL(url);
//     } catch (err) {
//       alert(err?.response?.data?.detail || "Excel export failed");
//     }
//   };

//   // sorting
//   const [sortConfig, setSortConfig] = useState({
//     key: sp.get("sort_by") || "full_name",
//     direction: sp.get("sort_dir") || "asc",
//   });

//   const requestSort = (key) => {
//     setSortConfig((prev) => {
//       if (prev.key === key) return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
//       return { key, direction: "asc" };
//     });
//     setPage(1);
//   };

//   // forms
//   const [createForm, setCreateForm] = useState({
//     full_name: "",
//     email: "",
//     password: "",
//     role: "employee",
//     is_active: true,
//     phone_number: "",
//     designation: "",
//   });

//   const defaultPermissions = {
//     can_add_product: false,
//     can_edit_product: false,
//     can_delete_product: false,
//     can_view_product: true,

//     can_add_category: false,
//     can_view_category: true,
//     can_edit_category: false,
//     can_delete_category: false,

//     can_add_subcategory: false,
//     can_view_subcategory: true,
//     can_edit_subcategory: false,
//     can_delete_subcategory: false,

//     can_manage_orders: false,
//     can_manage_delivery_status: false,

//     can_view_payment: false,

//     can_view_users: true,
//     can_update_users: false,
//     can_delete_users: false,
//   };

//   const permissionFields = [
//     { key: "can_add_product", label: "Can add product" },
//     { key: "can_edit_product", label: "Can edit product" },
//     { key: "can_delete_product", label: "Can delete product" },
//     { key: "can_view_product", label: "Can view product" },

//     { key: "can_add_category", label: "Can add category" },
//     { key: "can_view_category", label: "Can view category" },
//     { key: "can_edit_category", label: "Can edit category" },
//     { key: "can_delete_category", label: "Can delete category" },

//     { key: "can_add_subcategory", label: "Can add subcategory" },
//     { key: "can_view_subcategory", label: "Can view subcategory" },
//     { key: "can_edit_subcategory", label: "Can edit subcategory" },
//     { key: "can_delete_subcategory", label: "Can delete subcategory" },

//     { key: "can_manage_orders", label: "Can manage orders" },
//     { key: "can_manage_delivery_status", label: "Can manage delivery status" },

//     { key: "can_view_payment", label: "Can view payment" },

//     { key: "can_view_users", label: "Can view users" },
//     { key: "can_update_users", label: "Can update users" },
//     { key: "can_delete_users", label: "Can delete users" },
//   ];

//   //  permission master from DB: [{id, code, label}]
//   const [permMaster, setPermMaster] = useState([]);

//   // create/edit permissions form
//   const [permForm, setPermForm] = useState(defaultPermissions);
//   const [editPermForm, setEditPermForm] = useState(defaultPermissions);
//   const [permLoading, setPermLoading] = useState(false);

//   // edit user form
//   const [editing, setEditing] = useState(null);
//   const [editForm, setEditForm] = useState({
//     full_name: "",
//     role: "user",
//     is_active: true,
//     phone_number: "",
//     designation: "",
//   });

//   //  load permission master once
//   useEffect(() => {
//     const loadPermMaster = async () => {
//       try {
//         const res = await API.get("/employee-permissions/all");
//         setPermMaster(res.data || []);
//       } catch (e) {
//         console.error("Failed to load permission master", e);
//       }
//     };
//     loadPermMaster();
//   }, []);

//   //  bool object -> permission_ids (SAFE)
//   const toPermissionIds = (boolObj) => {
//     return (permMaster || [])
//       .filter((p) => boolObj[p.code]) // code = can_add_product ...
//       .map((p) => p.id);
//   };

//   // debounce search
//   useEffect(() => {
//     const t = setTimeout(() => {
//       const value = q.trim();
//       if (value.length >= 3) setDebouncedQ(value);
//       else setDebouncedQ("");
//     }, 500);
//     return () => clearTimeout(t);
//   }, [q]);

//   // keep URL sync
//   useEffect(() => {
//     const next = new URLSearchParams(sp);
//     next.set("tab", "Users");
//     next.set("role", role);
//     next.set("page", String(page));
//     next.set("sort_by", sortConfig.key);
//     next.set("sort_dir", sortConfig.direction);

//     if (q.trim()) next.set("q", q.trim());
//     else next.delete("q");

//     if (active !== "") next.set("active", active);
//     else next.delete("active");

//     setSp(next, { replace: true });
//     // eslint-disable-next-line
//   }, [q, role, active, page, sortConfig.key, sortConfig.direction]);

//   const buildParams = (customPage) => {
//     const params = { page: customPage, limit, sort_by: sortConfig.key, sort_dir: sortConfig.direction };
//     if (debouncedQ) params.q = debouncedQ;
//     if (role) params.role = role;
//     if (active !== "") params.is_active = active === "true";
//     return params;
//   };

//   const fetchUsers = async (customPage = page) => {
//     setLoading(true);
//     setMsg("");
//     try {
//       const res = await API.get("/admin/users", { params: buildParams(customPage) });
//       setUsers(res.data.users || []);
//       setTotal(res.data.total || 0);
//     } catch (err) {
//       setMsg(err.response?.data?.detail || "Failed to load users");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUsers(page);
//     // eslint-disable-next-line
//   }, [page, sortConfig.key, sortConfig.direction]);

//   useEffect(() => {
//     setPage(1);
//     fetchUsers(1);
//     setActionMenu((s) => ({ ...s, open: false, user: null }));
//     closeEditModal();
//     // eslint-disable-next-line
//   }, [debouncedQ, role, active]);

//   // outside click menu close + esc close
//   useEffect(() => {
//     const onDown = (e) => {
//       if (!actionMenu.open) return;
//       if (menuRef.current && !menuRef.current.contains(e.target)) {
//         setActionMenu((s) => ({ ...s, open: false, user: null }));
//       }
//     };
//     const onKey = (e) => {
//       if (e.key === "Escape") {
//         setActionMenu((s) => ({ ...s, open: false, user: null }));
//         setShowCreateModal(false);
//         setShowEditModal(false);
//       }
//     };
//     document.addEventListener("mousedown", onDown);
//     document.addEventListener("keydown", onKey);
//     return () => {
//       document.removeEventListener("mousedown", onDown);
//       document.removeEventListener("keydown", onKey);
//     };
//   }, [actionMenu.open]);

//   const totalPages = Math.max(1, Math.ceil(total / limit));

//   //  fetch permissions for edit (returns ids)
//   const fetchEmployeePermissions = async (userId) => {
//     setPermLoading(true);
//     try {
//       const res = await API.get(`/employee-permissions/user/${userId}`);
//       const ids = res.data?.permission_ids || [];

//       const next = { ...defaultPermissions };
//       ids.forEach((id) => {
//         const p = permMaster.find((x) => x.id === id);
//         if (p?.code) next[p.code] = true;
//       });

//       setEditPermForm(next);
//     } catch {
//       setEditPermForm(defaultPermissions);
//     } finally {
//       setPermLoading(false);
//     }
//   };

//   const resetCreateForm = () => {
//     setCreateForm({
//       full_name: "",
//       email: "",
//       password: "",
//       role: "employee",
//       is_active: true,
//       phone_number: "",
//       designation: "",
//     });
//     setPermForm(defaultPermissions);
//   };

//   const openCreateModal = () => {
//     setMsg("");
//     resetCreateForm();
//     setEditing(null);
//     setShowCreateModal(true);
//     setActionMenu((s) => ({ ...s, open: false, user: null }));
//   };

//   const closeCreateModal = () => {
//     setShowCreateModal(false);
//     resetCreateForm();
//   };
//   const closeCreateOnly = () => setShowCreateModal(false);

//   const openEditModal = (u) => {
//     setMsg("");
//     setEditing(u);

//     setEditForm({
//       full_name: u.full_name || "",
//       role: u.role || "user",
//       is_active: u.is_active ?? true,
//       phone_number: u.phone_number || "",
//       designation: u.designation || "",
//     });

//     setShowEditModal(true);
//     setActionMenu((s) => ({ ...s, open: false, user: null }));

//     if ((u.role || "").toLowerCase() === "employee") fetchEmployeePermissions(u.id);
//     else setEditPermForm(defaultPermissions);
//   };

//   const closeEditModal = () => {
//     setShowEditModal(false);
//     setEditing(null);
//     setEditPermForm(defaultPermissions);
//   };
//   const closeEditOnly = () => setShowEditModal(false);

//   //  CREATE
//   const onCreate = async (e) => {
//     e.preventDefault();
//     setMsg("");

//     try {
//       const userRes = await API.post("/admin/users", {
//         ...createForm,
//         is_active: Boolean(createForm.is_active),
//       });

//       const createdUserId = userRes.data?.user?.id;

//       if ((createForm.role || "").toLowerCase() === "employee") {
//         // if you don't have employees table, REMOVE this block
//         // await API.post("/admin/employees", {...})

//         const permissionIds = toPermissionIds(permForm);

//         await API.post("/employee-permissions/set", {
//           user_id: createdUserId,
//           permission_ids: permissionIds,
//         });
//       }

//       setMsg("Record created ");
//       closeCreateModal();
//       setPage(1);
//       fetchUsers(1);
//     } catch (err) {
//       console.error("Create failed:", err?.response?.data || err);
//       setMsg(err.response?.data?.detail || "Create failed");
//     }
//   };

//   //  UPDATE
//   const onUpdate = async (e) => {
//     e.preventDefault();
//     if (!editing) return;
//     setMsg("");

//     try {
//       await API.put(`/admin/users/${editing.id}`, editForm);

//       const isEmployee = (editForm.role || editing.role || "").toLowerCase() === "employee";
//       if (isEmployee) {
//         const permissionIds = toPermissionIds(editPermForm);

//         await API.post("/employee-permissions/set", {
//           user_id: editing.id,
//           permission_ids: permissionIds,
//         });
//       }

//       setMsg("User updated ");
//       closeEditModal();
//       fetchUsers(page);
//     } catch (err) {
//       setMsg(err.response?.data?.detail || "Update failed");
//     }
//   };

//   const onDelete = async (id) => {
//     if (!window.confirm("Delete this user?")) return;
//     setMsg("");
//     try {
//       await API.delete(`/admin/users/${id}`);
//       setMsg("User deleted ");
//       setActionMenu((s) => ({ ...s, open: false, user: null }));

//       const nextPage = page > 1 && users.length === 1 ? page - 1 : page;
//       setPage(nextPage);
//       fetchUsers(nextPage);
//     } catch (err) {
//       setMsg(err.response?.data?.detail || "Delete failed");
//     }
//   };

//   const openActionMenu = (e, u) => {
//     const rect = e.currentTarget.getBoundingClientRect();
//     const x = Math.min(rect.right - 220, window.innerWidth - 230);
//     const y = rect.bottom + 8;
//     setActionMenu({ open: true, x, y, user: u });
//   };

//   const SortTH = ({ label, sortKey }) => {
//     const activeSort = sortConfig.key === sortKey;
//     return (
//       <th className="ua-thSort" onClick={() => requestSort(sortKey)} title="Click to sort">
//         <div className="ua-thInner">
//           <span>{label}</span>
//           <span className={`ua-sortIcon ${activeSort ? "active" : ""}`}>⇅</span>
//         </div>
//       </th>
//     );
//   };

//   return (
//     <div className="ua-card">
//       <div className="ua-head">
//         <div>
//           <h3 className="ua-title">Users</h3>
//           {msg && <p className="ua-msg">{msg}</p>}
//           {q.trim().length > 0 && q.trim().length < 3 && (
//             <p className="ua-muted">Type at least 3 letters to search</p>
//           )}
//         </div>
//       </div>

//       <div className="ua-toolbar ua-toolbarMulti">
//         <input className="ua-input ua-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name/email (min 3 chars)" />

//         <select className="ua-input ua-select" value={role} onChange={(e) => setRole(e.target.value)}>
//           <option value="employee">employee</option>
//           <option value="user">user</option>
//           <option value="admin">admin</option>
//         </select>

//         <select className="ua-input ua-select" value={active} onChange={(e) => setActive(e.target.value)}>
//           <option value="">All</option>
//           <option value="true">Active</option>
//           <option value="false">Inactive</option>
//         </select>

//         <button className="ua-btn ua-newBtn" onClick={openCreateModal}>New Record</button>

//         <button className="ua-iconBtn" onClick={exportExcel} title="Download Excel" type="button">⭳</button>
//       </div>

//       <div className="ua-tableWrap">
//         {loading ? (
//           <div className="ua-loading">Loading...</div>
//         ) : (
//           <table className="ua-table">
//             <thead>
//               <tr>
//                 <SortTH label="Full Name" sortKey="full_name" />
//                 <SortTH label="Email" sortKey="email" />
//                 <SortTH label="Role" sortKey="role" />
//                 <SortTH label="Active" sortKey="is_active" />
//                 <SortTH label="Phone" sortKey="phone_number" />
//                 <SortTH label="Designation" sortKey="designation" />
//                 <th className="ua-menuCol">
//                   <div className="ua-actionHeader">
//                     <span>Action</span>
//                     <span className="ua-refreshIcon" title="Refresh" onClick={(e) => { e.stopPropagation(); fetchUsers(page); }}>⟳</span>
//                   </div>
//                 </th>
//               </tr>
//             </thead>

//             <tbody>
//               {users.map((u) => (
//                 <tr key={u.id} className="ua-row" onClick={(e) => openActionMenu(e, u)} title="Click row to open actions">
//                   <td>{u.full_name}</td>
//                   <td
//                     style={{ color: "#1f3c88", cursor: "pointer", fontWeight: 600, textDecoration: "underline" }}
//                     onClick={(e) => {
//                       e.stopPropagation();
//                       const qs = new URLSearchParams({
//                         tab: "Users",
//                         role,
//                         q,
//                         active,
//                         page: String(page),
//                         sort_by: sortConfig.key,
//                         sort_dir: sortConfig.direction,
//                       }).toString();

//                       const r = (u.role || "").toLowerCase();
//                       if (r === "employee") navigate(`/admin/employees/${u.id}?${qs}`);
//                       else navigate(`/admin/users/${u.id}?${qs}`);
//                     }}
//                     title="View user details"
//                   >
//                     {u.email}
//                   </td>
//                   <td>{u.role}</td>
//                   <td>{String(u.is_active)}</td>
//                   <td>{u.phone_number || "-"}</td>
//                   <td>{u.designation || "-"}</td>
//                   <td className="ua-menuCol"><span className="ua-dots" title="Menu">⋯</span></td>
//                 </tr>
//               ))}

//               {users.length === 0 && (
//                 <tr>
//                   <td colSpan={7} className="ua-empty">No users found</td>
//                 </tr>
//               )}
//             </tbody>
//           </table>
//         )}
//       </div>

//       <div className="ua-pagination">
//         <button className="ua-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
//         <div className="ua-pageText">Page {page} / {Math.max(1, Math.ceil(total / limit))}</div>
//         <button className="ua-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
//       </div>

//       {/* Action Menu */}
//       {actionMenu.open && actionMenu.user && (
//         <div ref={menuRef} className="ua-menuBox" style={{ left: actionMenu.x, top: actionMenu.y }} onClick={(e) => e.stopPropagation()}>
//           <button className="ua-menuBtn" type="button" onClick={() => openEditModal(actionMenu.user)}>Edit</button>
//           <button className="ua-menuBtn ua-danger" type="button" onClick={() => onDelete(actionMenu.user.id)}>Delete</button>
//         </div>
//       )}

//       {/* CREATE MODAL */}
//       {showCreateModal && (
//         <div className="ua-modalOverlay">
//           <div className="ua-modalCard">
//             <div className="ua-modalHeader">
//               <h3 className="ua-modalTitle">Add New User</h3>
//               <button className="ua-closeBtn" onClick={closeCreateOnly} type="button" title="Close">✕</button>
//             </div>

//             <form onSubmit={onCreate}>
//               <input className="ua-input" placeholder="Full name" value={createForm.full_name}
//                 onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} required />

//               <input className="ua-input" placeholder="Email" type="email" value={createForm.email}
//                 onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} required />

//               <input className="ua-input" placeholder="Password" type="password" value={createForm.password}
//                 onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} required />

//               <input className="ua-input" placeholder="Phone" value={createForm.phone_number}
//                 onChange={(e) => setCreateForm({ ...createForm, phone_number: e.target.value })} />

//               <input className="ua-input" placeholder="Designation" value={createForm.designation}
//                 onChange={(e) => setCreateForm({ ...createForm, designation: e.target.value })} />

//               <div className="ua-row2">
//                 <select className="ua-input" value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}>
//                   <option value="employee">employee</option>
//                   <option value="user">user</option>
//                   <option value="admin">admin</option>
//                 </select>

//                 <select className="ua-input" value={String(createForm.is_active)}
//                   onChange={(e) => setCreateForm({ ...createForm, is_active: e.target.value === "true" })}>
//                   <option value="true">Active</option>
//                   <option value="false">Inactive</option>
//                 </select>
//               </div>

//               {createForm.role === "employee" && (
//                 <div className="ua-permBox">
//                   <div className="ua-permHead"><span className="ua-permTitle">Employee Permissions</span></div>
//                   <div className="ua-permGrid">
//                     {permissionFields.map((p) => (
//                       <label key={p.key} className="ua-check">
//                         <input
//                           type="checkbox"
//                           checked={!!permForm[p.key]}
//                           onChange={(e) => setPermForm((prev) => ({ ...prev, [p.key]: e.target.checked }))}
//                         />
//                         <span>{p.label}</span>
//                       </label>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               <div className="ua-actions">
//                 <button className="ua-btn ua-outline" type="button" onClick={closeCreateModal}>Cancel</button>
//                 <button className="ua-btn" type="submit">Create</button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* EDIT MODAL */}
//       {showEditModal && (
//         <div className="ua-modalOverlay">
//           <div className="ua-modalCard">
//             <div className="ua-modalHeader">
//               <h3 className="ua-modalTitle">Edit User</h3>
//               <button className="ua-closeBtn" onClick={closeEditOnly} type="button" title="Close">✕</button>
//             </div>

//             {!editing ? (
//               <p className="ua-muted">No user selected</p>
//             ) : (
//               <form onSubmit={onUpdate}>
//                 <p className="ua-muted">Editing: {editing.email}</p>

//                 <input className="ua-input" placeholder="Full name" value={editForm.full_name}
//                   onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} />

//                 <input className="ua-input" placeholder="Phone" value={editForm.phone_number}
//                   onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })} />

//                 <input className="ua-input" placeholder="Designation" value={editForm.designation}
//                   onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })} />

//                 <div className="ua-row2">
//                   <select className="ua-input" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
//                     <option value="employee">employee</option>
//                     <option value="user">user</option>
//                     <option value="admin">admin</option>
//                   </select>

//                   <select className="ua-input" value={String(editForm.is_active)}
//                     onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value === "true" })}>
//                     <option value="true">Active</option>
//                     <option value="false">Inactive</option>
//                   </select>
//                 </div>

//                 {(editForm.role || "").toLowerCase() === "employee" && (
//                   <div className="ua-permBox">
//                     <div className="ua-permHead"><span className="ua-permTitle">Employee Permissions</span></div>

//                     {permLoading ? (
//                       <div className="ua-muted">Loading permissions...</div>
//                     ) : (
//                       <div className="ua-permGrid">
//                         {permissionFields.map((p) => (
//                           <label key={p.key} className="ua-check">
//                             <input
//                               type="checkbox"
//                               checked={!!editPermForm[p.key]}
//                               onChange={(e) => setEditPermForm((prev) => ({ ...prev, [p.key]: e.target.checked }))}
//                             />
//                             <span>{p.label}</span>
//                           </label>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 <div className="ua-actions">
//                   <button className="ua-btn ua-outline" type="button" onClick={closeEditModal}>Cancel</button>
//                   <button className="ua-btn" type="submit">Save</button>
//                 </div>
//               </form>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default UsersAdmin;
// UserAdmin.jsx (UsersAdmin.jsx)

import React, { useEffect, useRef, useState } from "react";
import API from "../../api/api";
import "./UsersAdmin.css";
import { useNavigate, useSearchParams } from "react-router-dom";

const UsersAdmin = () => {
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();

  const [users, setUsers] = useState([]);

  //  Default checked permissions (by CODE)
  const DEFAULT_CODES = new Set([
    "can_view_users",
    "can_view_product",
    "can_view_category",
    "can_view_subcategory",
  ]);

  // filters
  const [q, setQ] = useState(sp.get("q") || "");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [role, setRole] = useState(sp.get("role") || "employee");
  const [active, setActive] = useState(sp.get("active") || "");

  const [page, setPage] = useState(Number(sp.get("page") || 1));
  const limit = 10;

  const [total, setTotal] = useState(0);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // action popup
  const [actionMenu, setActionMenu] = useState({
    open: false,
    x: 0,
    y: 0,
    user: null,
  });
  const menuRef = useRef(null);

  // excel export
  const exportExcel = async () => {
    try {
      const res = await API.get("/admin/export/users.xlsx", {
        params: { role, q },
        responseType: "blob",
      });

      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "users.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err?.response?.data?.detail || "Excel export failed");
    }
  };

  // sorting
  const [sortConfig, setSortConfig] = useState({
    key: sp.get("sort_by") || "full_name",
    direction: sp.get("sort_dir") || "asc",
  });

  const requestSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key)
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      return { key, direction: "asc" };
    });
    setPage(1);
  };

  // forms
  const [createForm, setCreateForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "employee",
    is_active: true,
    phone_number: "",
    designation: "",
  });

  //  permission master from DB: [{id, code, label}]
  const [permMaster, setPermMaster] = useState([]);

  //  create/edit permissions form (dynamic by master codes)
  const [permForm, setPermForm] = useState({});
  const [editPermForm, setEditPermForm] = useState({});
  const [permLoading, setPermLoading] = useState(false);

  // edit user form
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    full_name: "",
    role: "user",
    is_active: true,
    phone_number: "",
    designation: "",
  });

  // helper: build default checkbox object from master
  const buildDefaultPermObj = (masterList) => {
    const obj = {};
    (masterList || []).forEach((p) => {
      obj[p.code] = DEFAULT_CODES.has(p.code); //  default true for 4 codes
    });
    return obj;
  };

  //  load permission master once (and build defaults)
  useEffect(() => {
    const loadPermMaster = async () => {
      try {
        const res = await API.get("/employee-permissions/all");
        const master = res.data || [];
        setPermMaster(master);

        const defaults = buildDefaultPermObj(master);
        setPermForm(defaults);
        setEditPermForm(defaults);
      } catch (e) {
        console.error("Failed to load permission master", e);
        setPermMaster([]);
        setPermForm({});
        setEditPermForm({});
      }
    };
    loadPermMaster();
    // eslint-disable-next-line
  }, []);

  //  bool object -> permission_ids (SAFE)
  const toPermissionIds = (boolObj) => {
    return (permMaster || [])
      .filter((p) => !!boolObj[p.code]) // code = can_add_product ...
      .map((p) => p.id);
  };

  // debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      const value = q.trim();
      if (value.length >= 3) setDebouncedQ(value);
      else setDebouncedQ("");
    }, 500);
    return () => clearTimeout(t);
  }, [q]);

  // keep URL sync
  useEffect(() => {
    const next = new URLSearchParams(sp);
    next.set("tab", "Users");
    next.set("role", role);
    next.set("page", String(page));
    next.set("sort_by", sortConfig.key);
    next.set("sort_dir", sortConfig.direction);

    if (q.trim()) next.set("q", q.trim());
    else next.delete("q");

    if (active !== "") next.set("active", active);
    else next.delete("active");

    setSp(next, { replace: true });
    // eslint-disable-next-line
  }, [q, role, active, page, sortConfig.key, sortConfig.direction]);

  const buildParams = (customPage) => {
    const params = {
      page: customPage,
      limit,
      sort_by: sortConfig.key,
      sort_dir: sortConfig.direction,
    };
    if (debouncedQ) params.q = debouncedQ;
    if (role) params.role = role;
    if (active !== "") params.is_active = active === "true";
    return params;
  };

  const fetchUsers = async (customPage = page) => {
    setLoading(true);
    setMsg("");
    try {
      const res = await API.get("/admin/users", {
        params: buildParams(customPage),
      });
      setUsers(res.data.users || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      setMsg(err.response?.data?.detail || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page);
    // eslint-disable-next-line
  }, [page, sortConfig.key, sortConfig.direction]);

  useEffect(() => {
    setPage(1);
    fetchUsers(1);
    setActionMenu((s) => ({ ...s, open: false, user: null }));
    closeEditModal();
    // eslint-disable-next-line
  }, [debouncedQ, role, active]);

  // outside click menu close + esc close
  useEffect(() => {
    const onDown = (e) => {
      if (!actionMenu.open) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActionMenu((s) => ({ ...s, open: false, user: null }));
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setActionMenu((s) => ({ ...s, open: false, user: null }));
        setShowCreateModal(false);
        setShowEditModal(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [actionMenu.open]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  //  fetch permissions for edit (returns ids) + merge with defaults
  const fetchEmployeePermissions = async (userId) => {
    setPermLoading(true);
    try {
      const res = await API.get(`/employee-permissions/user/${userId}`);
      const ids = res.data?.permission_ids || [];

      const next = buildDefaultPermObj(permMaster);

      ids.forEach((id) => {
        const p = (permMaster || []).find((x) => x.id === id);
        if (p?.code) next[p.code] = true;
      });

      setEditPermForm(next);
    } catch {
      setEditPermForm(buildDefaultPermObj(permMaster));
    } finally {
      setPermLoading(false);
    }
  };

  const resetCreateForm = () => {
    setCreateForm({
      full_name: "",
      email: "",
      password: "",
      role: "employee",
      is_active: true,
      phone_number: "",
      designation: "",
    });

    //  reset permissions to defaults (4 checked)
    setPermForm(buildDefaultPermObj(permMaster));
  };

  const openCreateModal = () => {
    setMsg("");
    resetCreateForm();
    setEditing(null);
    setShowCreateModal(true);
    setActionMenu((s) => ({ ...s, open: false, user: null }));
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    resetCreateForm();
  };
  const closeCreateOnly = () => setShowCreateModal(false);

  const openEditModal = (u) => {
    setMsg("");
    setEditing(u);

    setEditForm({
      full_name: u.full_name || "",
      role: u.role || "user",
      is_active: u.is_active ?? true,
      phone_number: u.phone_number || "",
      designation: u.designation || "",
    });

    setShowEditModal(true);
    setActionMenu((s) => ({ ...s, open: false, user: null }));

    if ((u.role || "").toLowerCase() === "employee") fetchEmployeePermissions(u.id);
    else setEditPermForm(buildDefaultPermObj(permMaster));
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditing(null);
    setEditPermForm(buildDefaultPermObj(permMaster));
  };
  const closeEditOnly = () => setShowEditModal(false);

  // CREATE
  const onCreate = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      const userRes = await API.post("/admin/users", {
        ...createForm,
        is_active: Boolean(createForm.is_active),
      });

      const createdUserId = userRes.data?.user?.id;

      if ((createForm.role || "").toLowerCase() === "employee") {
        const permissionIds = toPermissionIds(permForm);

        await API.post("/employee-permissions/set", {
          user_id: createdUserId,
          permission_ids: permissionIds,
        });
      }

      setMsg("Record created ");
      closeCreateModal();
      setPage(1);
      fetchUsers(1);
    } catch (err) {
      console.error("Create failed:", err?.response?.data || err);
      setMsg(err.response?.data?.detail || "Create failed");
    }
  };

  // UPDATE
  const onUpdate = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setMsg("");

    try {
      await API.put(`/admin/users/${editing.id}`, editForm);

      const isEmployee = (editForm.role || editing.role || "").toLowerCase() === "employee";
      if (isEmployee) {
        const permissionIds = toPermissionIds(editPermForm);

        await API.post("/employee-permissions/set", {
          user_id: editing.id,
          permission_ids: permissionIds,
        });
      }

      setMsg("User updated ");
      closeEditModal();
      fetchUsers(page);
    } catch (err) {
      setMsg(err.response?.data?.detail || "Update failed");
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    setMsg("");
    try {
      await API.delete(`/admin/users/${id}`);
      setMsg("User deleted ");
      setActionMenu((s) => ({ ...s, open: false, user: null }));

      const nextPage = page > 1 && users.length === 1 ? page - 1 : page;
      setPage(nextPage);
      fetchUsers(nextPage);
    } catch (err) {
      setMsg(err.response?.data?.detail || "Delete failed");
    }
  };

  const openActionMenu = (e, u) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(rect.right - 220, window.innerWidth - 230);
    const y = rect.bottom + 8;
    setActionMenu({ open: true, x, y, user: u });
  };

  const SortTH = ({ label, sortKey }) => {
    const activeSort = sortConfig.key === sortKey;
    return (
      <th className="ua-thSort" onClick={() => requestSort(sortKey)} title="Click to sort">
        <div className="ua-thInner">
          <span>{label}</span>
          <span className={`ua-sortIcon ${activeSort ? "active" : ""}`}>⇅</span>
        </div>
      </th>
    );
  };

  return (
    <div className="ua-card">
      <div className="ua-head">
        <div>
          <h3 className="ua-title">Users</h3>
          {msg && <p className="ua-msg">{msg}</p>}
          {q.trim().length > 0 && q.trim().length < 3 && (
            <p className="ua-muted">Type at least 3 letters to search</p>
          )}
        </div>
      </div>

      <div className="ua-toolbar ua-toolbarMulti">
        <input
          className="ua-input ua-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name/email (min 3 chars)"
        />

        <select className="ua-input ua-select" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="employee">employee</option>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>

        <select className="ua-input ua-select" value={active} onChange={(e) => setActive(e.target.value)}>
          <option value="">All</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        <button className="ua-btn ua-newBtn" onClick={openCreateModal}>
          New Record
        </button>

        <button className="ua-iconBtn" onClick={exportExcel} title="Download Excel" type="button">
          ⭳
        </button>
      </div>

      <div className="ua-tableWrap">
        {loading ? (
          <div className="ua-loading">Loading...</div>
        ) : (
          <table className="ua-table">
            <thead>
              <tr>
                <SortTH label="Full Name" sortKey="full_name" />
                <SortTH label="Email" sortKey="email" />
                <SortTH label="Role" sortKey="role" />
                <SortTH label="Active" sortKey="is_active" />
                <SortTH label="Phone" sortKey="phone_number" />
                <SortTH label="Designation" sortKey="designation" />
                <th className="ua-menuCol">
                  <div className="ua-actionHeader">
                    <span>Action</span>
                    <span
                      className="ua-refreshIcon"
                      title="Refresh"
                      onClick={(e) => {
                        e.stopPropagation();
                        fetchUsers(page);
                      }}
                    >
                      ⟳
                    </span>
                  </div>
                </th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr
                  key={u.id}
                  className="ua-row"
                  onClick={(e) => openActionMenu(e, u)}
                  title="Click row to open actions"
                >
                  <td>{u.full_name}</td>
                  <td
                    style={{
                      color: "#1f3c88",
                      cursor: "pointer",
                      fontWeight: 600,
                      textDecoration: "underline",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      const qs = new URLSearchParams({
                        tab: "Users",
                        role,
                        q,
                        active,
                        page: String(page),
                        sort_by: sortConfig.key,
                        sort_dir: sortConfig.direction,
                      }).toString();

                      const r = (u.role || "").toLowerCase();
                      if (r === "employee") navigate(`/admin/employees/${u.id}?${qs}`);
                      else navigate(`/admin/users/${u.id}?${qs}`);
                    }}
                    title="View user details"
                  >
                    {u.email}
                  </td>
                  <td>{u.role}</td>
                  <td>{String(u.is_active)}</td>
                  <td>{u.phone_number || "-"}</td>
                  <td>{u.designation || "-"}</td>
                  <td className="ua-menuCol">
                    <span className="ua-dots" title="Menu">
                      ⋯
                    </span>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="ua-empty">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="ua-pagination">
        <button className="ua-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <div className="ua-pageText">
          Page {page} / {Math.max(1, Math.ceil(total / limit))}
        </div>
        <button className="ua-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>

      {/* Action Menu */}
      {actionMenu.open && actionMenu.user && (
        <div
          ref={menuRef}
          className="ua-menuBox"
          style={{ left: actionMenu.x, top: actionMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="ua-menuBtn" type="button" onClick={() => openEditModal(actionMenu.user)}>
            Edit
          </button>
          <button className="ua-menuBtn ua-danger" type="button" onClick={() => onDelete(actionMenu.user.id)}>
            Delete
          </button>
        </div>
      )}

      {/* CREATE MODAL */}
      {showCreateModal && (
        <div className="ua-modalOverlay">
          <div className="ua-modalCard">
            <div className="ua-modalHeader">
              <h3 className="ua-modalTitle">Add New User</h3>
              <button className="ua-closeBtn" onClick={closeCreateOnly} type="button" title="Close">
                ✕
              </button>
            </div>

            <form onSubmit={onCreate}>
              <input
                className="ua-input"
                placeholder="Full name"
                value={createForm.full_name}
                onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })}
                required
              />

              <input
                className="ua-input"
                placeholder="Email"
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                required
              />

              <input
                className="ua-input"
                placeholder="Password"
                type="password"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                required
              />

              <input
                className="ua-input"
                placeholder="Phone"
                value={createForm.phone_number}
                onChange={(e) => setCreateForm({ ...createForm, phone_number: e.target.value })}
              />

              <input
                className="ua-input"
                placeholder="Designation"
                value={createForm.designation}
                onChange={(e) => setCreateForm({ ...createForm, designation: e.target.value })}
              />

              <div className="ua-row2">
                <select
                  className="ua-input"
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                >
                  <option value="employee">employee</option>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>

                <select
                  className="ua-input"
                  value={String(createForm.is_active)}
                  onChange={(e) => setCreateForm({ ...createForm, is_active: e.target.value === "true" })}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              {createForm.role === "employee" && (
                <div className="ua-permBox">
                  <div className="ua-permHead">
                    <span className="ua-permTitle">Employee Permissions</span>
                  </div>

                  <div className="ua-permGrid">
                    {(permMaster || []).map((p) => (
                      <label key={p.id} className="ua-check">
                        <input
                          type="checkbox"
                          checked={!!permForm[p.code]}
                          onChange={(e) => setPermForm((prev) => ({ ...prev, [p.code]: e.target.checked }))}
                        />
                        <span>{p.label || p.code}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="ua-actions">
                <button className="ua-btn ua-outline" type="button" onClick={closeCreateModal}>
                  Cancel
                </button>
                <button className="ua-btn" type="submit">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && (
        <div className="ua-modalOverlay">
          <div className="ua-modalCard">
            <div className="ua-modalHeader">
              <h3 className="ua-modalTitle">Edit User</h3>
              <button className="ua-closeBtn" onClick={closeEditOnly} type="button" title="Close">
                ✕
              </button>
            </div>

            {!editing ? (
              <p className="ua-muted">No user selected</p>
            ) : (
              <form onSubmit={onUpdate}>
                <p className="ua-muted">Editing: {editing.email}</p>

                <input
                  className="ua-input"
                  placeholder="Full name"
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                />

                <input
                  className="ua-input"
                  placeholder="Phone"
                  value={editForm.phone_number}
                  onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                />

                <input
                  className="ua-input"
                  placeholder="Designation"
                  value={editForm.designation}
                  onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                />

                <div className="ua-row2">
                  <select className="ua-input" value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                    <option value="employee">employee</option>
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>

                  <select
                    className="ua-input"
                    value={String(editForm.is_active)}
                    onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value === "true" })}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>

                {(editForm.role || "").toLowerCase() === "employee" && (
                  <div className="ua-permBox">
                    <div className="ua-permHead">
                      <span className="ua-permTitle">Employee Permissions</span>
                    </div>

                    {permLoading ? (
                      <div className="ua-muted">Loading permissions...</div>
                    ) : (
                      <div className="ua-permGrid">
                        {(permMaster || []).map((p) => (
                          <label key={p.id} className="ua-check">
                            <input
                              type="checkbox"
                              checked={!!editPermForm[p.code]}
                              onChange={(e) =>
                                setEditPermForm((prev) => ({ ...prev, [p.code]: e.target.checked }))
                              }
                            />
                            <span>{p.label || p.code}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="ua-actions">
                  <button className="ua-btn ua-outline" type="button" onClick={closeEditModal}>
                    Cancel
                  </button>
                  <button className="ua-btn" type="submit">
                    Save
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersAdmin;