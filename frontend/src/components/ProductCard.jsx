import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useUnreadCount from "../hooks/useUnreadCount";

export default function ProductCard({ product }) {
  const image = product.images?.[0];
  const { isAdmin } = useAuth();
  const unread = useUnreadCount();

  return (
    <div className="rounded-lg bg-white border border-[#e6ddc9] overflow-hidden">
      {image ? (
        <div className="h-40 bg-cover bg-center" style={{ backgroundImage: `url(${image})` }} />
      ) : (
        <div className="h-40 bg-[#f6f0df] flex items-center justify-center text-xs text-charcoal">No image</div>
      )}
      <div className="p-4">
      <span className="inline-block bg-wine text-parchment text-[10px] font-mono uppercase px-2 py-1 rounded-sm mb-3">{product.category}</span>
      <div className="font-display text-ink text-base mb-1">{product.name}</div>
      <div className="text-charcoal text-xs mb-3">{product.gsm} · code {product.code}</div>
      <div className="font-mono text-wine text-sm mb-3">₹{product.price}/pc</div>
            <div className="flex gap-2">
              <Link to={product.productType === "WEDDING_CARD" ? `/wedding-cards/${product._id}` : `/printing-products/${product._id}`} className="flex-1 text-center text-xs py-2 rounded-sm border border-ink text-ink">View Details</Link>
              {!isAdmin ? (
                <Link to={`/chat?productId=${product._id}`} className="flex-1 text-center text-xs py-2 rounded-sm bg-ink text-parchment flex items-center justify-center gap-2">
                  <span>Chat & Negotiate</span>
                  {unread > 0 && <span className="inline-flex items-center justify-center bg-wine text-parchment text-[10px] font-mono px-2 py-0.5 rounded">{unread}</span>}
                </Link>
              ) : (
                <div className="flex-1 text-sm text-charcoal flex items-center justify-center">{typeof product.stock !== "undefined" ? (product.stock > 0 ? `In stock: ${product.stock}` : "Out of stock") : ""}</div>
              )}
            </div>
      </div>
    </div>
  );
}
