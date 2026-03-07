import React, { useEffect, useRef, useState } from "react";
import API from "../../api/api";
import "./ProductsAdmin.css";
import { useNavigate, useSearchParams } from "react-router-dom";

const ProductsAdmin = () => {
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // filters
  const [q, setQ] = useState(sp.get("q") || "");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [brand, setBrand] = useState(sp.get("brand") || "");
  const [page, setPage] = useState(Number(sp.get("page") || 1));
  const limit = 10;

  const [total, setTotal] = useState(0);

  // sorting
  const [sortConfig, setSortConfig] = useState({
    key: sp.get("sort_by") || "title",
    direction: sp.get("sort_dir") || "asc",
  });

  // action popup
  const [actionMenu, setActionMenu] = useState({
    open: false,
    x: 0,
    y: 0,
    product: null,
  });
  const menuRef = useRef(null);

  const requestSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
    setPage(1);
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

  // sync URL
  useEffect(() => {
    const next = new URLSearchParams(sp);
    next.set("tab", "Products");
    next.set("page", String(page));
    next.set("sort_by", sortConfig.key);
    next.set("sort_dir", sortConfig.direction);

    if (q.trim()) next.set("q", q.trim());
    else next.delete("q");

    if (brand.trim()) next.set("brand", brand.trim());
    else next.delete("brand");

    setSp(next, { replace: true });
    // eslint-disable-next-line
  }, [q, brand, page, sortConfig.key, sortConfig.direction]);

  const buildParams = (customPage) => {
    const params = {
      page: customPage,
      limit,
      sort_by: sortConfig.key,
      sort_dir: sortConfig.direction,
    };

    if (debouncedQ) params.q = debouncedQ;
    if (brand) params.brand = brand;

    return params;
  };

  const fetchProducts = async (customPage = page) => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get("/products", {
        params: buildParams(customPage),
      });

      setProducts(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (error) {
      console.error("Error loading products:", error);
      setMsg(error?.response?.data?.detail || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
    // eslint-disable-next-line
  }, [page, sortConfig.key, sortConfig.direction]);

  useEffect(() => {
    setPage(1);
    fetchProducts(1);
    setActionMenu((s) => ({ ...s, open: false, product: null }));
    // eslint-disable-next-line
  }, [debouncedQ, brand]);

  // close action menu
  useEffect(() => {
    const onDown = (e) => {
      if (!actionMenu.open) return;
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setActionMenu((s) => ({ ...s, open: false, product: null }));
      }
    };

    const onKey = (e) => {
      if (e.key === "Escape") {
        setActionMenu((s) => ({ ...s, open: false, product: null }));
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

  const openActionMenu = (e, p) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(rect.right - 220, window.innerWidth - 230);
    const y = rect.bottom + 8;
    setActionMenu({ open: true, x, y, product: p });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    setMsg("");
    try {
      await API.delete(`/products/${id}`);
      setMsg("Product deleted");

      const nextPage = page > 1 && products.length === 1 ? page - 1 : page;
      setPage(nextPage);
      fetchProducts(nextPage);

      setActionMenu((s) => ({ ...s, open: false, product: null }));
    } catch (err) {
      setMsg(err?.response?.data?.detail || "Delete failed");
    }
  };

  const SortTH = ({ label, sortKey }) => {
    const activeSort = sortConfig.key === sortKey;
    return (
      <th
        className="pa-thSort"
        onClick={() => requestSort(sortKey)}
        title="Click to sort"
      >
        <div className="pa-thInner">
          <span>{label}</span>
          <span className={`pa-sortIcon ${activeSort ? "active" : ""}`}>
            ⇅
          </span>
        </div>
      </th>
    );
  };

  return (
    <div className="pa-card">
      <div className="pa-head">
        <div>
          <h3 className="pa-title">Products</h3>
          {msg && <p className="pa-msg">{msg}</p>}
          {q.trim().length > 0 && q.trim().length < 3 && (
            <p className="pa-muted">Type at least 3 letters to search</p>
          )}
        </div>
      </div>

      <div className="pa-toolbar pa-toolbarMulti">
        <input
          className="pa-input pa-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title/slug/brand (min 3 chars)"
        />

        <input
          className="pa-input pa-select"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          placeholder="Filter by brand"
        />

        <button
          className="pa-btn pa-newBtn"
          onClick={() => navigate("/admin/products/create")}
          type="button"
        >
          New Record
        </button>

        <button
          className="pa-iconBtn"
          title="Refresh"
          type="button"
          onClick={() => fetchProducts(page)}
        >
          ⟳
        </button>
      </div>

      <div className="pa-tableWrap">
        {loading ? (
          <div className="pa-loading">Loading...</div>
        ) : (
          <table className="pa-table">
            <thead>
              <tr>
                <SortTH label="Title" sortKey="title" />
                <SortTH label="Slug" sortKey="slug" />
                <SortTH label="Brand" sortKey="brand" />
                <SortTH label="Description" sortKey="description" />
                <th className="pa-menuCol">Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr
                  key={p.id}
                  className="pa-row"
                  onClick={(e) => openActionMenu(e, p)}
                  title="Click row to open actions"
                >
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
                        tab: "Products",
                        q,
                        brand,
                        page: String(page),
                        sort_by: sortConfig.key,
                        sort_dir: sortConfig.direction,
                      }).toString();

                      navigate(`/admin/products/${p.id}?${qs}`);
                    }}
                    title="View product details"
                  >
                    {p.title}
                  </td>
                  <td>{p.slug || "-"}</td>
                  <td>{p.brand || "-"}</td>
                  <td>{p.description || "-"}</td>
                  <td className="pa-menuCol">
                    <span className="pa-dots">⋯</span>
                  </td>
                </tr>
              ))}

              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="pa-empty">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="pa-pagination">
        <button
          className="pa-btn"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Prev
        </button>

        <div className="pa-pageText">
          Page {page} / {totalPages}
        </div>

        <button
          className="pa-btn"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>

      {actionMenu.open && actionMenu.product && (
        <div
          ref={menuRef}
          className="pa-menuBox"
          style={{ left: actionMenu.x, top: actionMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="pa-menuBtn"
            type="button"
            onClick={() => navigate(`/admin/products/${actionMenu.product.id}`)}
          >
            View
          </button>

          <button
            className="pa-menuBtn"
            type="button"
            onClick={() =>
              navigate(`/admin/products/edit/${actionMenu.product.id}`)
            }
          >
            Edit
          </button>

          <button
            className="pa-menuBtn pa-danger"
            type="button"
            onClick={() => handleDelete(actionMenu.product.id)}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductsAdmin;