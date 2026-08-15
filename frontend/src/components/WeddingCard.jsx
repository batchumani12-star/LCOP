import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useUnreadCount from "../hooks/useUnreadCount";

export default function WeddingCard({ product }) {
  const [hovered, setHovered] = useState(false);
  const image = product.images?.[0];
  const hoverImage = product.images?.[1] || product.images?.[0];
  const { isAdmin } = useAuth();
  const unread = useUnreadCount();

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setHovered((h) => !h)}
      className="relative rounded-lg overflow-hidden bg-white border border-[#e6ddc9] cursor-pointer"
    >
      <div className="h-52 relative bg-cover bg-center" style={{ backgroundImage: `url(${hovered ? hoverImage : image})` }}>
        <div
          className="absolute inset-0 flex flex-col justify-end p-4 transition-opacity duration-300"
          style={{ background: "linear-gradient(to top, rgba(36,18,32,0.9), transparent)", opacity: hovered ? 1 : 0 }}
        >
          <p className="text-parchment text-xs mb-2 line-clamp-2">{product.description}</p>
          <Link to={`/wedding-cards/${product._id}`} onClick={(e) => e.stopPropagation()} className="text-gold text-xs font-medium flex items-center gap-1">
            View details <ChevronRight size={14} />
          </Link>
        </div>
        <span className="absolute top-3 left-3 bg-gold text-ink text-[10px] font-mono uppercase px-2 py-1 rounded-sm">{product.code}</span>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between mb-1">
          <div className="font-display text-ink text-base">{product.name}</div>
          <div className="font-mono text-wine text-sm">₹{product.price}/card</div>
        </div>
        <div className="text-charcoal text-xs mb-2">{product.sizes?.join(" · ")}</div>
        <div className="text-sm text-charcoal mb-3">
          {typeof product.stock !== "undefined" ? (product.stock > 0 ? `In stock: ${product.stock} piece${product.stock === 1 ? "" : "s"}` : "Out of stock") : ""}
        </div>
        <div className="flex gap-2">
          <Link to={`/wedding-cards/${product._id}`} className="flex-1 text-center text-xs py-2 rounded-sm border border-ink text-ink">View Details</Link>
          {!isAdmin && (
            <Link to={`/chat?productId=${product._id}`} className="flex-1 text-center text-xs py-2 rounded-sm bg-wine text-parchment">
              <span>Chat & Negotiate</span>
              {unread > 0 && <span className="ml-2 inline-flex items-center justify-center bg-wine text-parchment text-[10px] font-mono px-2 py-0.5 rounded">{unread}</span>}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
