// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import API from "../../api/api";
// import "./ProductDetails.css";

// const ProductDetails = () => {
//   const { id } = useParams();
//   const navigate = useNavigate();

//   const [product, setProduct] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [msg, setMsg] = useState("");

//   const fetchProduct = async () => {
//     setLoading(true);
//     setMsg("");

//     try {
//       const res = await API.get(`/products/${id}`);
//       setProduct(res.data);
//     } catch (error) {
//       console.error("Error loading product:", error);
//       setMsg("Failed to load product details");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (id) fetchProduct();
//   }, [id]);

//   const getImageUrl = () => {
//     if (!product) return "";

//     return (
//       product.image_url ||
//       product.image ||
//       product.thumbnail ||
//       product.photo ||
//       (product.images && product.images.length > 0
//         ? product.images[0].url || product.images[0].image_url
//         : "")
//     );
//   };

//   const imageUrl = getImageUrl();

//   return (
//     <div className="pd-page">
//       <button
//         className="pd-back"
//         onClick={() => navigate("/admin")}
//         type="button"
//       >
//         ← Back
//       </button>

//       <h1 className="pd-title">Product Details</h1>

//       {msg && <div className="pd-msg">{msg}</div>}

//       {loading ? (
//         <div className="pd-box">Loading product...</div>
//       ) : !product ? (
//         <div className="pd-box">No product found</div>
//       ) : (
//         <div className="pd-layout">
//           <div className="pd-details-box">
//             <div className="pd-field">
//               <div className="pd-label">Title</div>
//               <div className="pd-value">{product.title || "-"}</div>
//             </div>

//             <div className="pd-field">
//               <div className="pd-label">Slug</div>
//               <div className="pd-value">{product.slug || "-"}</div>
//             </div>

//             <div className="pd-field">
//               <div className="pd-label">Brand</div>
//               <div className="pd-value">{product.brand || "-"}</div>
//             </div>

//             <div className="pd-field">
//               <div className="pd-label">Description</div>
//               <div className="pd-value">{product.description || "-"}</div>
//             </div>
//           </div>

//           <div className="pd-image-box">
//             {imageUrl ? (
//               <img
//                 src={imageUrl}
//                 alt={product.title || "product"}
//                 className="pd-image"
//               />
//             ) : (
//               <div className="pd-image-placeholder">No Image</div>
//             )}
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ProductDetails;
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../../api/api";
import "./ProductDetails.css";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const goBack = () => {
    navigate(`/admin-dashboard${location.search || "?tab=Products"}`, {
      replace: true,
    });
  };

  const fetchProduct = async () => {
    setLoading(true);
    setMsg("");

    try {
      const res = await API.get(`/products/${id}`);
      setProduct(res.data);
    } catch (error) {
      console.error("Error loading product:", error);
      setMsg("Failed to load product details");
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProduct();
    // eslint-disable-next-line
  }, [id]);

  const getImageUrl = () => {
    if (!product) return "";

    const raw =
      product.image_url ||
      product.image ||
      product.thumbnail ||
      product.photo ||
      (product.images && product.images.length > 0
        ? product.images[0].url || product.images[0].image_url
        : "");

    if (!raw) return "";

    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return raw;
    }

    return `http://127.0.0.1:8000/${raw.replace(/^\/+/, "")}`;
  };

  const imageUrl = getImageUrl();

  return (
    <div className="pd-page">
      <div className="pd-top">
        <button className="pd-back" onClick={goBack} type="button">
          ← Back
        </button>
      </div>

      <h1 className="pd-title">Product Details</h1>

      {msg && <div className="pd-msg">{msg}</div>}

      {loading ? (
        <div className="pd-box">Loading product...</div>
      ) : !product ? (
        <div className="pd-box">No product found</div>
      ) : (
        <div className="pd-layout">
          <div className="pd-details-box">
            <div className="pd-field">
              <div className="pd-label">Title</div>
              <div className="pd-value">{product.title || "-"}</div>
            </div>

            <div className="pd-field">
              <div className="pd-label">Slug</div>
              <div className="pd-value">{product.slug || "-"}</div>
            </div>

            <div className="pd-field">
              <div className="pd-label">Brand</div>
              <div className="pd-value">{product.brand || "-"}</div>
            </div>

            <div className="pd-field">
              <div className="pd-label">Description</div>
              <div className="pd-value">{product.description || "-"}</div>
            </div>
          </div>

          <div className="pd-image-box">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.title || "product"}
                className="pd-image"
              />
            ) : (
              <div className="pd-image-placeholder">No Image</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;