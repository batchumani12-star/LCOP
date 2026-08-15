import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, MapPin, MessageCircle, Phone, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function UserDashboard() {
  const { user, updateProfile, isAdmin } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", currentPassword: "", newPassword: "" });
  const [avatar, setAvatar] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      address: user.address || "",
      currentPassword: "",
      newPassword: "",
    });
  }, [user]);

  useEffect(() => {
    setLoadingChats(true);
    api
      .get("/conversations")
      .then((res) => setConversations(res.data.data.conversations))
      .catch(() => toast.error("Could not load your chats"))
      .finally(() => setLoadingChats(false));
  }, []);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value) payload.append(key, value);
      });
      if (avatar) payload.append("avatar", avatar);

      await updateProfile(payload);
      setForm((current) => ({ ...current, currentPassword: "", newPassword: "" }));
      setAvatar(null);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-14">
      <div className="text-wine font-mono text-xs tracking-[0.3em] uppercase mb-2">My Account</div>
      <h1 className="font-display text-3xl text-ink mb-8">Dashboard</h1>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6">
        <aside className="bg-white border border-[#e6ddc9] rounded-lg p-5 h-fit">
          <div className="w-24 h-24 rounded-full bg-[#f6f0df] overflow-hidden flex items-center justify-center mb-4">
            {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : <User className="text-charcoal" size={34} />}
          </div>
          <h2 className="font-display text-xl text-ink">{user?.name}</h2>
          <div className="mt-4 space-y-2 text-sm text-charcoal">
            <div className="flex items-center gap-2"><Mail size={15} /> {user?.email}</div>
            {user?.phone && <div className="flex items-center gap-2"><Phone size={15} /> {user.phone}</div>}
            {user?.address && <div className="flex items-start gap-2"><MapPin size={15} className="mt-0.5" /> {user.address}</div>}
          </div>
        </aside>

        <div className="space-y-6">
          <form onSubmit={submit} className="bg-white border border-[#e6ddc9] rounded-lg p-5">
            <h2 className="font-display text-xl text-ink mb-4">Edit profile</h2>
            <div className="grid md:grid-cols-2 gap-3">
              <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
              <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
              <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
              <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={(e) => setAvatar(e.target.files?.[0] || null)} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
              <textarea placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="md:col-span-2 border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
              <input type="password" placeholder="Current password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
              <input type="password" placeholder="New password" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} className="border border-[#e6ddc9] rounded-sm px-3 py-2 text-sm" />
            </div>
            <button disabled={saving} className="mt-4 bg-wine text-parchment text-sm px-4 py-2 rounded-sm">{saving ? "Saving..." : "Save changes"}</button>
          </form>

          {/* Hide My chats for admins */}
          {!isAdmin && (
            <section className="bg-white border border-[#e6ddc9] rounded-lg p-5">
              <h2 className="font-display text-xl text-ink mb-4">My chats</h2>
              {loadingChats && <div className="text-sm text-charcoal">Loading chats...</div>}
              {!loadingChats && conversations.length === 0 && <div className="text-sm text-charcoal">No chats yet.</div>}
              <div className="space-y-3">
                {conversations.map((chat) => (
                  <Link key={chat._id} to={`/chat?conversationId=${chat._id}`} className="flex items-center gap-3 border border-[#f0ead9] rounded-lg p-3 hover:border-gold">
                    <div className="w-12 h-12 rounded-sm bg-[#f6f0df] overflow-hidden flex-shrink-0">
                      {chat.productId?.images?.[0] && <img src={chat.productId.images[0]} alt={chat.productId.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-ink truncate">{chat.productId?.name || "General chat"}</div>
                      <div className="text-xs text-charcoal">Code {chat.productId?.code || "N/A"} · {chat.status}</div>
                    </div>
                    <MessageCircle size={18} className="text-wine" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
