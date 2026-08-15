const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true },
    productType: { type: String, enum: ["WEDDING_CARD", "PRINTING_PRODUCT"], required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    images: [{ type: String }],
    sizes: [{ type: String }],
    paperType: { type: String, default: "" },
    gsm: { type: String, default: "" },
    printingType: { type: String, default: "" },
    quantityOptions: [{ type: Number }],
    minimumOrderQuantity: { type: Number, default: 1 },
    customizationAvailable: { type: Boolean, default: true },
    deliveryInfo: { type: String, default: "7-10 business days" },
    featured: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
    // stock: number of pieces/cards available in inventory
    stock: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", category: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);
