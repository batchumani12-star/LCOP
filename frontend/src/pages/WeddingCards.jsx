import React, { useEffect, useState } from "react";
import api from "../services/api";
import WeddingCard from "../components/WeddingCard";

export default function WeddingCards() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .get("/products/wedding-cards", { params: { search, sort } })
      .then((res) => setProducts(res.data.data.products))
      .catch(() => setError("Could not load wedding cards. Please try again."))
      .finally(() => setLoading(false));
  }, [search, sort]);

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="text-wine font-mono text-xs tracking-[0.3em] uppercase mb-2">Wedding Card Catalogue</div>
      <h1 className="font-display text-3xl text-ink mb-6">A specimen shelf, not a spreadsheet.</h1>

      <div className="flex flex-wrap gap-3 mb-8">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search wedding cards"
          className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm flex-1 min-w-[200px]"
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>

      {loading && <div className="text-sm text-charcoal">Loading wedding cards...</div>}
      {error && <div className="text-sm text-wine">{error}</div>}
      {!loading && !error && products.length === 0 && (
        <div className="text-sm text-charcoal">No wedding cards found. Try changing your search or filters.</div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => <WeddingCard key={p._id} product={p} />)}
      </div>
    </div>
  );
}
