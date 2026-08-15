import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import { ChatProvider } from "./context/ChatContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import WeddingCards from "./pages/WeddingCards";
import PrintingProducts from "./pages/PrintingProducts";
import ProductDetails from "./pages/ProductDetails";
import Chat from "./pages/Chat";
import UserDashboard from "./pages/UserDashboard";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminUsers from "./pages/admin/Users";
import AdminConversations from "./pages/admin/Conversations";
import AdminQuotations from "./pages/admin/Quotations";

export default function App() {
  return (
    <ChatProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/wedding-cards" element={<WeddingCards />} />
            <Route path="/wedding-cards/:id" element={<ProductDetails />} />
            <Route path="/printing-products/:id" element={<ProductDetails />} />
            <Route path="/printing-products" element={<PrintingProducts />} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />

            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>}>
              <Route path="dashboard" element={null} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="conversations" element={<AdminConversations />} />
              <Route path="quotations" element={<AdminQuotations />} />
            </Route>
          </Routes>
        </main>
        <Footer />
      </div>
    </ChatProvider>
  );
}
