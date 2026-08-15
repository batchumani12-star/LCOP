import React, { useEffect, useState } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";

const emptyForm = { name: "", code: "", category: "", productType: "WEDDING_CARD", price: "", description: "", gsm: "", minimumOrderQuantity: 1 };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFiles, setImageFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await api.get("/products", { params: { limit: 100 } });
    setProducts(res.data.data.products);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function submit(e) {
    e.preventDefault();
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      imageFiles.forEach((file) => payload.append("images", file));

      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product created");
      }
      setForm(emptyForm);
      setImageFiles([]);
      setEditingId(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product");
    }
  }

  async function remove(id) {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete product");
    }
  }

  function edit(p) {
    setEditingId(p._id);
    setForm({ name: p.name, code: p.code, category: p.category, productType: p.productType, price: p.price, description: p.description, gsm: p.gsm, minimumOrderQuantity: p.minimumOrderQuantity });
    setImageFiles([]);
  }

  return (
    <div>
      <h3 className="font-display text-xl text-ink mb-4">{editingId ? "Edit product" : "Create product"}</h3>
      <form onSubmit={submit} className="grid md:grid-cols-3 gap-3 mb-8 bg-white border border-[#e6ddc9] rounded-lg p-4">
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
        <input required placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
        <input required placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
        <select value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm">
          <option value="WEDDING_CARD">Wedding card</option>
          <option value="PRINTING_PRODUCT">Printing product</option>
        </select>
        <input required type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
        <input placeholder="GSM / paper" value={form.gsm} onChange={(e) => setForm({ ...form, gsm: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
        <input type="number" placeholder="Minimum order qty" value={form.minimumOrderQuantity} onChange={(e) => setForm({ ...form, minimumOrderQuantity: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
        <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" multiple onChange={(e) => setImageFiles(Array.from(e.target.files || []))} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm md:col-span-3" />
        {imageFiles.length > 0 && <div className="md:col-span-3 text-xs text-charcoal">{imageFiles.length} image{imageFiles.length === 1 ? "" : "s"} selected</div>}
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm md:col-span-3" />
        <div className="md:col-span-3 flex gap-2">
          <button className="bg-wine text-parchment text-sm px-4 py-2 rounded-sm">{editingId ? "Update product" : "Create product"}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); setImageFiles([]); }} className="text-sm px-4 py-2 rounded-sm border border-[#e6ddc9]">Cancel</button>}
        </div>
      </form>

      <h3 className="font-display text-xl text-ink mb-4">All products</h3>
      {loading && <div className="text-sm text-charcoal">Loading...</div>}
      <div className="bg-white border border-[#e6ddc9] rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="text-left text-charcoal"><th className="px-4 py-2">Code</th><th className="px-4 py-2">Name</th><th className="px-4 py-2">Type</th><th className="px-4 py-2">Price</th><th className="px-4 py-2">Actions</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-t border-[#f0ead9]">
                <td className="px-4 py-2 font-mono">{p.code}</td>
                <td className="px-4 py-2">{p.name}</td>
                <td className="px-4 py-2">{p.productType}</td>
                <td className="px-4 py-2">₹{p.price}</td>
                <td className="px-4 py-2 flex gap-2">
                  <button onClick={() => edit(p)} className="text-wine">Edit</button>
                  <button onClick={() => remove(p._id)} className="text-charcoal">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
