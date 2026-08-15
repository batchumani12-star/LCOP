import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Mail, MessageCircle, Trash } from "lucide-react";
import api from "../../services/api";
import toast from "react-hot-toast";

export default function AdminConversations() {
  const [conversations, setConversations] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const selectedUserId = searchParams.get("userId") || "";

  useEffect(() => {
    api.get("/conversations").then((res) => setConversations(res.data.data.conversations)).finally(() => setLoading(false));
  }, []);

  const users = useMemo(() => {
    const groupedUsers = conversations.reduce((usersMap, conversation) => {
      const user = conversation.userId;
      const userId = user?._id || "unknown";
      if (!usersMap[userId]) {
        usersMap[userId] = {
          user,
          conversations: [],
          lastMessageAt: conversation.lastMessageAt,
        };
      }
      usersMap[userId].conversations.push(conversation);
      if (new Date(conversation.lastMessageAt) > new Date(usersMap[userId].lastMessageAt)) {
        usersMap[userId].lastMessageAt = conversation.lastMessageAt;
      }
      return usersMap;
    }, {});

    return Object.entries(groupedUsers)
      .map(([id, group]) => ({ id, ...group }))
      .sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt));
  }, [conversations]);

  const activeUserId = selectedUserId || users[0]?.id || "";
  const activeGroup = users.find((group) => group.id === activeUserId);

  async function deleteConversation(conversationId) {
    if (!confirm("Delete this conversation and all messages?")) return;
    try {
      await api.delete(`/conversations/${conversationId}`);
      setConversations((prev) => prev.filter((c) => c._id !== conversationId));
      toast.success("Conversation deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete conversation");
    }
  }

  return (
    <div>
      <h3 className="font-display text-xl text-ink mb-4">Customer conversations</h3>
      {loading && <div className="text-sm text-charcoal">Loading...</div>}
      {!loading && conversations.length === 0 && <div className="text-sm text-charcoal">No conversations yet.</div>}
      {!loading && conversations.length > 0 && (
        <div className="grid lg:grid-cols-[280px_1fr] gap-5">
          <div className="bg-white border border-[#e6ddc9] rounded-lg overflow-hidden">
            {users.map((group) => (
              <button
                key={group.id}
                onClick={() => setSearchParams({ userId: group.id })}
                className={`w-full text-left px-4 py-3 border-b border-[#f0ead9] ${activeUserId === group.id ? "bg-[#F5F1E7]" : "bg-white"}`}
              >
                <div className="font-display text-ink text-sm underline decoration-transparent hover:decoration-current">
                  {group.user?.name || "Unknown user"}
                </div>
                <div className="text-xs text-charcoal flex items-center gap-1 mt-1"><Mail size={12} /> {group.user?.email || "No email"}</div>
                <div className="text-[11px] text-wine mt-1">{group.conversations.length} conversation{group.conversations.length === 1 ? "" : "s"}</div>
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#e6ddc9] rounded-lg p-4">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <div className="font-display text-lg text-ink">{activeGroup?.user?.name || "Unknown user"}</div>
                <div className="text-xs text-charcoal">{activeGroup?.user?.email || "No email"}</div>
              </div>
              <div className="text-xs text-charcoal">{activeGroup?.conversations.length || 0} total</div>
            </div>

            <div className="space-y-3">
              {activeGroup?.conversations.map((c) => (
                <div key={c._id} className="flex items-center gap-3 border border-[#f0ead9] rounded-lg p-3 text-sm hover:border-gold">
                  <a href={`/chat?conversationId=${c._id}`} className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 rounded-sm bg-[#f6f0df] overflow-hidden flex-shrink-0">
                      {c.productId?.images?.[0] && <img src={c.productId.images[0]} alt={c.productId.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-ink truncate">{c.productId?.name || "General chat"}</div>
                      <div className="text-xs text-charcoal">Code {c.productId?.code || "N/A"} · Last active {new Date(c.lastMessageAt).toLocaleString()}</div>
                    </div>
                  </a>
                  <button onClick={() => deleteConversation(c._id)} className="text-red-500 flex items-center gap-1 text-xs">
                    <Trash size={14} /> Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
