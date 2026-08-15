import React from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const statusColor = {
  PENDING: "bg-gold",
  SENT: "bg-gold",
  ACCEPTED: "bg-sage",
  REJECTED: "bg-wine",
  EXPIRED: "bg-charcoal",
};

export default function QuotationCard({ quotation, onUpdated, canRespond }) {
  async function respond(status) {
    try {
      const res = await api.put(`/quotations/${quotation._id}`, { status });
      toast.success(`Quotation ${status.toLowerCase()}`);
      onUpdated?.(res.data.data.quotation);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update quotation");
    }
  }

  return (
    <div className="border border-gold bg-[#FFF9EC] rounded-md p-3 w-full max-w-sm text-sm">
      <div className="font-display text-ink mb-2">Quotation</div>
      <div className="text-charcoal space-y-1 text-xs">
        <div>Quantity: {quotation.quantity}</div>
        <div>Listed price: ₹{quotation.originalPrice}/card</div>
        <div>Negotiated price: ₹{quotation.negotiatedPrice}/card</div>
        <div className="font-mono">Total: ₹{quotation.totalAmount?.toLocaleString()}</div>
        <div className="flex items-center gap-2">
          Status:
          <span className={`text-parchment text-[10px] px-2 py-0.5 rounded-sm ${statusColor[quotation.status]}`}>{quotation.status}</span>
        </div>
      </div>
      {canRespond && quotation.status === "SENT" && (
        <div className="flex gap-2 mt-3">
          <button onClick={() => respond("ACCEPTED")} className="text-xs px-3 py-1.5 rounded-sm bg-sage text-parchment">Accept</button>
          <button onClick={() => respond("REJECTED")} className="text-xs px-3 py-1.5 rounded-sm border border-wine text-wine">Reject</button>
        </div>
      )}
    </div>
  );
}
