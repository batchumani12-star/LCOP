const Product = require("../models/Product");
const { success, error } = require("../utils/apiResponse");

function getProductPayload(req) {
  const payload = { ...req.body };
  if (req.files?.length) {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    payload.images = req.files.map((file) => `${baseUrl}/uploads/${file.filename}`);
  }
  return payload;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getProducts(req, res) {
  try {
    const { search, category, productType, minPrice, maxPrice, size, paperType, sort, featured, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search?.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { name: pattern },
        { code: pattern },
        { category: pattern },
        { description: pattern },
        { paperType: pattern },
        { gsm: pattern },
        { printingType: pattern },
      ];
    }
    if (category) filter.category = category;
    if (productType) filter.productType = productType;
    if (size) filter.sizes = size;
    if (paperType) filter.paperType = paperType;
    if (featured) filter.featured = featured === "true";
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { price: 1 };
    if (sort === "price_desc") sortOption = { price: -1 };
    if (sort === "newest") sortOption = { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    return success(res, 200, "Products fetched", { products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    return error(res, 500, "Failed to fetch products", err.message);
  }
}

async function getWeddingCards(req, res) {
  req.query.productType = "WEDDING_CARD";
  return getProducts(req, res);
}

async function getPrintingProducts(req, res) {
  req.query.productType = "PRINTING_PRODUCT";
  return getProducts(req, res);
}

async function getProductById(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return error(res, 404, "Product not found");
    return success(res, 200, "Product fetched", { product });
  } catch (err) {
    return error(res, 500, "Failed to fetch product", err.message);
  }
}

async function createProduct(req, res) {
  try {
    const product = await Product.create(getProductPayload(req));
    return success(res, 201, "Product created successfully", { product });
  } catch (err) {
    return error(res, 400, "Failed to create product", err.message);
  }
}

async function updateProduct(req, res) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, getProductPayload(req), { new: true, runValidators: true });
    if (!product) return error(res, 404, "Product not found");
    return success(res, 200, "Product updated successfully", { product });
  } catch (err) {
    return error(res, 400, "Failed to update product", err.message);
  }
}

async function deleteProduct(req, res) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return error(res, 404, "Product not found");
    return success(res, 200, "Product deleted successfully", {});
  } catch (err) {
    return error(res, 500, "Failed to delete product", err.message);
  }
}

module.exports = {
  getProducts,
  getWeddingCards,
  getPrintingProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
