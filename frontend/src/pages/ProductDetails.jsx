import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import useUnreadCount from "../hooks/useUnreadCount";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const unread = useUnreadCount();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stock, setStock] = useState(0);
  const [savingStock, setSavingStock] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${id}`)
      .then((res) => {
        setProduct(res.data.data.product);
        setStock(res.data.data.product.stock || 0);
      })
      .catch(() => setError("Product not found."))
      .finally(() => setLoading(false));
  }, [id]);

  async function updateStock(e) {
    e.preventDefault();
    try {
      setSavingStock(true);
      const payload = { stock: Number(stock) };
      const res = await api.put(`/products/${id}`, payload);
      setProduct(res.data.data.product);
      toast.success("Stock updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update stock");
    } finally {
      setSavingStock(false);
    }
  }

  if (loading) return <div className="max-w-5xl mx-auto px-5 py-10 text-sm text-charcoal">Loading...</div>;
  if (error || !product) return <div className="max-w-5xl mx-auto px-5 py-10 text-sm text-wine">{error || "Product not found."}</div>;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm mb-6 text-wine">
        <ArrowLeft size={14} /> Back
      </button>
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          <div className="h-96 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${product.images?.[0]})` }} />
          {/* Stock info shown below the image for both users and admins */}
          <div className="mt-3 text-sm text-charcoal">
            {typeof product.stock !== "undefined" ? (
              product.stock > 0 ? (
                <div>In stock: <span className="font-mono text-ink">{product.stock}</span> piece{product.stock === 1 ? "" : "s"} available</div>
              ) : (
                <div className="text-wine">Out of stock</div>
              )
            ) : null}
          </div>
        </div>
        <div>
          <span className="bg-gold text-ink text-[10px] font-mono uppercase px-2 py-1 rounded-sm">{product.code}</span>
          <h1 className="font-display text-3xl text-ink mt-3 mb-2">{product.name}</h1>
          <p className="text-charcoal text-sm mb-4">{product.description}</p>
          <div className="font-mono text-wine text-2xl mb-5">₹{product.price} <span className="text-sm">/ card</span></div>
          <div className="grid grid-cols-2 gap-4 text-sm text-charcoal mb-6">
            <div><div className="text-xs uppercase tracking-wider text-gold mb-1">Sizes</div>{product.sizes?.join(", ")}</div>
            <div><div className="text-xs uppercase tracking-wider text-gold mb-1">Paper</div>{product.gsm}</div>
            <div><div className="text-xs uppercase tracking-wider text-gold mb-1">Min order</div>{product.minimumOrderQuantity} pcs</div>
            <div><div className="text-xs uppercase tracking-wider text-gold mb-1">Delivery</div>{product.deliveryInfo}</div>
          </div>

          <div className="flex gap-3 items-center">
            {!isAdmin && (
              <>
                <Link to={`/chat?productId=${product._id}`} className="px-5 py-3 text-sm rounded-sm bg-wine text-parchment flex items-center gap-2">Chat & Negotiate{unread > 0 && <span className="ml-2 inline-flex items-center justify-center bg-wine text-parchment text-[10px] font-mono px-2 py-0.5 rounded">{unread}</span>}</Link>
                <Link to={`/chat?productId=${product._id}&custom=true`} className="px-5 py-3 text-sm rounded-sm border border-ink text-ink">Request Custom Quote</Link>
              </>
            )}

            {isAdmin && (
              <form onSubmit={updateStock} className="flex items-center gap-2">
                <label className="text-sm text-charcoal">Stock</label>
                <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm w-28" />
                <button type="submit" disabled={savingStock} className="px-3 py-2 text-sm bg-wine text-parchment rounded-sm">{savingStock ? "Saving..." : "Update"}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
