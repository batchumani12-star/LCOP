import React, { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import api from "../../services/api";
import { LayoutDashboard, Package, Users, MessagesSquare, FileStack } from "lucide-react";
import useAdminNotifications from "../../hooks/useAdminNotifications";

const navItems = [
  ["/admin/dashboard", "Dashboard", LayoutDashboard],
  ["/admin/products", "Products", Package],
  ["/admin/users", "Users", Users],
  ["/admin/conversations", "Conversations", MessagesSquare],
  ["/admin/quotations", "Quotations", FileStack],
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  useAdminNotifications();

  useEffect(() => {
    async function loadStats() {
      const [products, users, conversations, quotations] = await Promise.all([
        api.get("/products", { params: { limit: 1 } }),
        api.get("/users"),
        api.get("/conversations"),
        api.get("/quotations"),
      ]);
      const wedding = await api.get("/products/wedding-cards", { params: { limit: 1 } });
      const printing = await api.get("/products/printing", { params: { limit: 1 } });
      setStats({
        total: products.data.data.total,
        wedding: wedding.data.data.total,
        printing: printing.data.data.total,
        users: users.data.data.users.length,
        conversations: conversations.data.data.conversations.length,
        pendingQuotations: quotations.data.data.quotations.filter((q) => q.status === "SENT" || q.status === "PENDING").length,
      });
    }
    loadStats().catch(() => {});
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 flex gap-6">
      <div className="w-52 bg-ink text-parchment rounded-lg p-4 hidden md:block h-fit">
        <div className="font-display text-sm mb-4 flex items-center gap-2"><LayoutDashboard size={16} /> Admin</div>
        {navItems.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-2 text-xs py-2 ${isActive ? "text-gold" : "opacity-80"}`}>
            <Icon size={14} /> {label}
          </NavLink>
        ))}
      </div>
      <div className="flex-1">
        <h2 className="font-display text-2xl text-ink mb-6">Dashboard overview</h2>
        {!stats && <div className="text-sm text-charcoal">Loading stats...</div>}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {[
              ["Total products", stats.total],
              ["Wedding cards", stats.wedding],
              ["Printing products", stats.printing],
              ["Total users", stats.users],
              ["Active conversations", stats.conversations],
              ["Pending quotations", stats.pendingQuotations],
            ].map(([label, val]) => (
              <div key={label} className="bg-white border border-[#e6ddc9] rounded-lg p-4">
                <div className="font-mono text-2xl text-ink">{val}</div>
                <div className="text-charcoal text-xs">{label}</div>
              </div>
            ))}
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
}
