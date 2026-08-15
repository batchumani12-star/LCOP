import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, MessageCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useUnreadCount from "../hooks/useUnreadCount";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const unread = useUnreadCount();
  const navigate = useNavigate();

  const links = [
    ["/", "Home"],
    ["/wedding-cards", "Wedding Cards"],
    ["/printing-products", "Printing Products"],
  ];

  return (
    <div className="sticky top-0 z-40 bg-ink text-parchment">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-5 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full border border-gold text-gold flex items-center justify-center font-display">L</div>
          <div>
            <div className="font-display text-lg leading-none">LCOP</div>
            <div className="text-gold text-[10px] tracking-[0.2em] uppercase">Printing Press</div>
          </div>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm">
          {links.map(([to, label]) => (
            <Link key={to} to={to} className="hover:text-gold">{label}</Link>
          ))}
          {user && <Link to="/dashboard" className="hover:text-gold">Dashboard</Link>}
          {isAdmin && <Link to="/admin/dashboard" className="hover:text-gold">Admin Dashboard</Link>}
        </div>
        <div className="hidden md:flex items-center gap-4">
          <Link to="/chat" className="flex items-center gap-2 text-sm border border-gold text-gold rounded-sm px-3 py-2">
            <MessageCircle size={16} /> Chat
            {unread > 0 && <span className="ml-2 inline-flex items-center justify-center bg-wine text-parchment text-[10px] font-mono px-2 py-0.5 rounded">{unread}</span>}
          </Link>
          {user ? (
            <button onClick={() => { logout(); navigate("/"); }} className="text-sm">Logout</button>
          ) : (
            <Link to="/login" className="text-sm">Login</Link>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
      {open && (
        <div className="md:hidden flex flex-col gap-3 px-5 pb-4 text-sm">
          {links.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)}>{label}</Link>
          ))}
          {user && <Link to="/dashboard" onClick={() => setOpen(false)}>Dashboard</Link>}
          {isAdmin && <Link to="/admin/dashboard" onClick={() => setOpen(false)}>Admin Dashboard</Link>}
          <Link to="/chat" onClick={() => setOpen(false)} className="text-gold">Chat & Negotiate{unread > 0 && <span className="ml-2 inline-flex items-center justify-center bg-wine text-parchment text-[10px] font-mono px-2 py-0.5 rounded">{unread}</span>}</Link>
          {user ? (
            <button onClick={() => { logout(); setOpen(false); navigate("/"); }} className="text-left">Logout</button>
          ) : (
            <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
          )}
        </div>
      )}
    </div>
  );
}
