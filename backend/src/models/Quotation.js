const mongoose = require("mongoose");

const quotationSchema = new mongoose.Schema(
  {
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quantity: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    negotiatedPrice: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    notes: { type: String, default: "" },
    status: { type: String, enum: ["PENDING", "SENT", "ACCEPTED", "REJECTED", "EXPIRED"], default: "PENDING" },
    validUntil: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quotation", quotationSchema);
