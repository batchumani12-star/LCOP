import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../services/api";
import ChatWindow from "../components/ChatWindow";
import toast from "react-hot-toast";

export default function Chat() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");
  const conversationId = searchParams.get("conversationId");
  const [conversation, setConversation] = useState(null);
  const [product, setProduct] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      try {
        const list = await api.get("/conversations");
        setConversations(list.data.data.conversations);

        if (conversationId) {
          try {
            const convRes = await api.get(`/conversations/${conversationId}`);
            setConversation(convRes.data.data.conversation);
            setProduct(convRes.data.data.conversation.productId);
          } catch (convErr) {
            const status = convErr.response?.status;
            const msg = convErr.response?.data?.message || "Conversation not found";
            if (status === 403) {
              toast.error("You don't have access to this conversation");
            } else if (status === 404) {
              toast.error("Conversation not found");
            } else {
              toast.error(msg);
            }
            console.error("Conversation fetch error:", convErr.response?.data);
          }
        } else if (productId) {
          const prodRes = await api.get(`/products/${productId}`);
          setProduct(prodRes.data.data.product);
          const convRes = await api.post("/conversations", { productId });
          setConversation(convRes.data.data.conversation);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || "Could not start chat");
        console.error("Chat init error:", err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [productId, conversationId]);

  if (loading) return <div className="max-w-3xl mx-auto px-5 py-10 text-sm text-charcoal">Loading chat...</div>;

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="font-display text-2xl text-ink mb-6">Chat with LCOP</h1>
      {!conversation && (
        <div className="space-y-4">
          <div className="text-sm text-charcoal">Pick a product and hit "Chat & Negotiate" to start a focused conversation.</div>
          {conversations.length > 0 && (
            <div className="bg-white border border-[#e6ddc9] rounded-lg p-4">
              <h2 className="font-display text-lg text-ink mb-3">Continue a previous chat</h2>
              <div className="space-y-2">
                {conversations.map((c) => (
                  <a key={c._id} href={`/chat?conversationId=${c._id}`} className="block text-sm border border-[#f0ead9] rounded-sm px-3 py-2 hover:border-gold">
                    {c.productId?.name || "General chat"} <span className="text-charcoal text-xs">· {new Date(c.lastMessageAt).toLocaleString()}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      {conversation && <ChatWindow conversation={conversation} product={product} />}
    </div>
  );
}
