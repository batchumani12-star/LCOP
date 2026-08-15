const Quotation = require("../models/Quotation");
const { success, error } = require("../utils/apiResponse");

async function createQuotation(req, res) {
  try {
    const { conversationId, productId, userId, quantity, originalPrice, negotiatedPrice, notes, validUntil } = req.body;
    const totalAmount = Number(quantity) * Number(negotiatedPrice);
    const quotation = await Quotation.create({
      conversationId,
      productId,
      userId,
      adminId: req.user._id,
      quantity,
      originalPrice,
      negotiatedPrice,
      totalAmount,
      notes,
      validUntil,
      status: "SENT",
    });
    return success(res, 201, "Quotation created successfully", { quotation });
  } catch (err) {
    return error(res, 400, "Failed to create quotation", err.message);
  }
}

async function getQuotations(req, res) {
  try {
    const filter = req.user.role === "ADMIN" ? {} : { userId: req.user._id };
    const quotations = await Quotation.find(filter)
      .populate("productId", "name code images")
      .sort({ createdAt: -1 });
    return success(res, 200, "Quotations fetched", { quotations });
  } catch (err) {
    return error(res, 500, "Failed to fetch quotations", err.message);
  }
}

async function getQuotationById(req, res) {
  try {
    const quotation = await Quotation.findById(req.params.id).populate("productId", "name code images");
    if (!quotation) return error(res, 404, "Quotation not found");
    return success(res, 200, "Quotation fetched", { quotation });
  } catch (err) {
    return error(res, 500, "Failed to fetch quotation", err.message);
  }
}

async function updateQuotation(req, res) {
  try {
    const quotation = await Quotation.findById(req.params.id);
    if (!quotation) return error(res, 404, "Quotation not found");

    const isOwner = quotation.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "ADMIN";
    if (!isOwner && !isAdmin) return error(res, 403, "Not authorized to update this quotation");

    if (!isAdmin && req.body.status && !["ACCEPTED", "REJECTED"].includes(req.body.status)) {
      return error(res, 403, "Customers may only accept or reject a quotation");
    }

    const updated = await Quotation.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    return success(res, 200, "Quotation updated successfully", { quotation: updated });
  } catch (err) {
    return error(res, 400, "Failed to update quotation", err.message);
  }
}

module.exports = { createQuotation, getQuotations, getQuotationById, updateQuotation };
