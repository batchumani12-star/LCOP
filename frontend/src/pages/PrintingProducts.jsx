import React, { useEffect, useState } from "react";
import api from "../services/api";
import ProductCard from "../components/ProductCard";

const categories = ["Pamphlets", "Brochures", "Business Cards", "Flyers", "Posters", "Letterheads", "Envelopes", "Stickers", "Invitations", "Banners"];

export default function PrintingProducts() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;

    api
      .get("/products/printing", { params })
      .then((res) => setProducts(res.data.data.products))
      .catch(() => setError("Could not load printing products. Please try again."))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="text-wine font-mono text-xs tracking-[0.3em] uppercase mb-2">Printing Marketplace</div>
      <h1 className="font-display text-3xl text-ink mb-6">Commercial print, priced by the sheet.</h1>

      <div className="mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, code, paper or category"
          className="w-full border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <button onClick={() => setCategory("")} className={`text-xs px-3 py-1.5 rounded-sm border ${category === "" ? "bg-ink text-parchment border-ink" : "border-[#e6ddc9] text-charcoal"}`}>All</button>
        {categories.map((c) => (
          <button key={c} onClick={() => setCategory(c)} className={`text-xs px-3 py-1.5 rounded-sm border ${category === c ? "bg-ink text-parchment border-ink" : "border-[#e6ddc9] text-charcoal"}`}>{c}</button>
        ))}
      </div>

      {loading && <div className="text-sm text-charcoal">Loading printing products...</div>}
      {error && <div className="text-sm text-wine">{error}</div>}
      {!loading && !error && products.length === 0 && (
        <div className="text-sm text-charcoal">No products found. Try a different category.</div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </div>
  );
}
