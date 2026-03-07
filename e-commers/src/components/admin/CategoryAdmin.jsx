import React, { useEffect, useMemo, useRef, useState } from "react";
import API from "../../api/api";
import "./CategoryAdmin.css";

const CategoryAdmin = () => {
  const [rows, setRows] = useState([]);

  // filters
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");

  const [page, setPage] = useState(1);
  const limit = 10;

  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", slug: "" });

  // action menu (same as Users)
  const [actionMenu, setActionMenu] = useState({
    open: false,
    x: 0,
    y: 0,
    row: null,
  });
  const menuRef = useRef(null);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total]);

  // debounce search (same as Users)
  useEffect(() => {
    const t = setTimeout(() => {
      const value = q.trim();
      if (value.length >= 1) setDebouncedQ(value);
      else setDebouncedQ("");
    }, 500);
    return () => clearTimeout(t);
  }, [q]);

  const fetchCategories = async (customPage = page) => {
    setLoading(true);
    setMsg("");
    try {
      const res = await API.get("/categories", {
        params: {
          page: customPage,
          limit,
          q: debouncedQ || undefined,
        },
      });

      const items = res.data?.items ?? res.data?.data ?? res.data ?? [];
      const t = res.data?.total ?? (Array.isArray(items) ? items.length : 0);

      setRows(Array.isArray(items) ? items : []);
      setTotal(Number.isFinite(t) ? t : 0);
    } catch (err) {
      console.error(err);
      setRows([]);
      setTotal(0);
      setMsg(err?.response?.data?.detail || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories(1);
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    setPage(1);
    fetchCategories(1);
    setActionMenu((s) => ({ ...s, open: false, row: null }));
    // eslint-disable-next-line
  }, [debouncedQ]);

  useEffect(() => {
    fetchCategories(page);
    // eslint-disable-next-line
  }, [page]);

  // outside click close menu + esc close
  useEffect(() => {
    const onDown = (e) => {
      if (!actionMenu.open) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActionMenu((s) => ({ ...s, open: false, row: null }));
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setActionMenu((s) => ({ ...s, open: false, row: null }));
        setShowModal(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [actionMenu.open]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", slug: "" });
    setShowModal(true);
    setActionMenu((s) => ({ ...s, open: false, row: null }));
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({ name: row?.name || "", slug: row?.slug || "" });
    setShowModal(true);
    setActionMenu((s) => ({ ...s, open: false, row: null }));
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    const payload = {
      name: form.name.trim(),
      slug: (form.slug || "").trim() || undefined,
    };

    if (!payload.name) {
      setMsg("Name is required");
      return;
    }

    try {
      if (editing?.id) {
        await API.put(`/categories/${editing.id}`, payload);
        setMsg("Category updated");
      } else {
        await API.post("/categories", payload);
        setMsg("Category created");
      }
      closeModal();
      fetchCategories(page);
    } catch (err) {
      console.error(err);
      setMsg(err?.response?.data?.detail || "Save failed");
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    setMsg("");
    try {
      await API.delete(`/categories/${id}`);
      setMsg("Category deleted");
      setActionMenu((s) => ({ ...s, open: false, row: null }));

      const nextPage = rows.length === 1 && page > 1 ? page - 1 : page;
      setPage(nextPage);
      fetchCategories(nextPage);
    } catch (err) {
      console.error(err);
      setMsg(err?.response?.data?.detail || "Delete failed");
    }
  };

  const openActionMenu = (e, row) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(rect.right - 220, window.innerWidth - 230);
    const y = rect.bottom + 8;
    setActionMenu({ open: true, x, y, row });
  };

  return (
    <div className="ca-card">
      <div className="ca-head">
        <div>
          <h3 className="ca-title">Category</h3>
          {msg && <p className="ca-msg">{msg}</p>}
        </div>
      </div>

      <div className="ca-toolbar ca-toolbarMulti">
        <input
          className="ca-input ca-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search category..."
        />

        <button className="ca-btn ca-newBtn" onClick={openCreate}>
           Add Category
        </button>
      </div>

      <div className="ca-tableWrap">
        {loading ? (
          <div className="ca-loading">Loading...</div>
        ) : (
          <table className="ca-table">
            <thead>
              <tr>
                {/* <th style={{ width: 90 }}>ID</th> */}
                <th>Name</th>
                <th>Slug</th>
                <th className="ca-menuCol">Action</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className="ca-row"
                  onClick={(e) => openActionMenu(e, r)}
                  title="Click row to open actions"
                >
                  {/* <td>{r.id}</td> */}
                  <td>{r.name}</td>
                  <td style={{ opacity: 0.75 }}>{r.slug || "-"}</td>
                  <td className="ca-menuCol">
                    <span className="ca-dots">⋯</span>
                  </td>
                </tr>
              ))}

              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="ca-empty">
                    No categories found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="ca-pagination">
        <button className="ca-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </button>
        <div className="ca-pageText">
          Page {page} / {totalPages}
        </div>
        <button className="ca-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
          Next
        </button>
      </div>

      {/* Action Menu */}
      {actionMenu.open && actionMenu.row && (
        <div
          ref={menuRef}
          className="ca-menuBox"
          style={{ left: actionMenu.x, top: actionMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="ca-menuBtn" type="button" onClick={() => openEdit(actionMenu.row)}>
            Edit
          </button>
          <button className="ca-menuBtn ca-danger" type="button" onClick={() => onDelete(actionMenu.row.id)}>
            Delete
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="ca-modalOverlay" onClick={closeModal}>
          <div className="ca-modalCard" onClick={(e) => e.stopPropagation()}>
            <div className="ca-modalHeader">
              <h3 className="ca-modalTitle">{editing ? "Edit Category" : "Create Category"}</h3>
              <button className="ca-closeBtn" onClick={closeModal} type="button" title="Close">
                ✕
              </button>
            </div>

            <form onSubmit={submit}>
              <label className="ca-label">Name</label>
              <input
                className="ca-input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Category name"
              />

              <label className="ca-label" style={{ marginTop: 10 }}>
                Slug (optional)
              </label>
              <input
                className="ca-input"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="electronics"
              />

              <div className="ca-actions">
                <button type="button" className="ca-btn ca-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="ca-btn">
                  {editing ? "Save" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryAdmin;