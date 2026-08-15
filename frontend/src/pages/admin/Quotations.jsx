import React, { useEffect, useState } from "react";
import api from "../../services/api";
import QuotationCard from "../../components/QuotationCard";

export default function AdminQuotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/quotations").then((res) => setQuotations(res.data.data.quotations)).finally(() => setLoading(false));
  }, []);

  function handleUpdate(updated) {
    setQuotations((qs) => qs.map((q) => (q._id === updated._id ? updated : q)));
  }

  return (
    <div>
      <h3 className="font-display text-xl text-ink mb-4">Quotations</h3>
      {loading && <div className="text-sm text-charcoal">Loading...</div>}
      {!loading && quotations.length === 0 && <div className="text-sm text-charcoal">No quotations yet. Create one from a customer conversation.</div>}
      <div className="flex flex-wrap gap-4">
        {quotations.map((q) => (
          <QuotationCard key={q._id} quotation={q} onUpdated={handleUpdate} canRespond={false} />
        ))}
      </div>
    </div>
  );
}
