import React, { useEffect, useRef, useState } from "react";
import api from "../services/api";
import { getSocket } from "../services/socket";
import { useAuth } from "../context/AuthContext";
import QuotationCard from "./QuotationCard";
import { Send } from "lucide-react";

export default function ChatWindow({ conversation, product }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [quotations, setQuotations] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    if (!conversation?._id) return;
    api.get(`/conversations/${conversation._id}/messages`).then((res) => setMessages(res.data.data.messages));
    api.get(`/quotations`).then((res) =>
      setQuotations(res.data.data.quotations.filter((q) => q.conversationId === conversation._id))
    );

    const socket = getSocket();
    socket.emit("conversation:join", conversation._id);

    function onNew(msg) {
      if (msg.conversationId === conversation._id) setMessages((m) => [...m, msg]);
    }
    function onTypingStart() { setTyping(true); }
    function onTypingStop() { setTyping(false); }

    socket.on("message:new", onNew);
    socket.on("typing:start", onTypingStart);
    socket.on("typing:stop", onTypingStop);

    return () => {
      socket.emit("conversation:leave", conversation._id);
      socket.off("message:new", onNew);
      socket.off("typing:start", onTypingStart);
      socket.off("typing:stop", onTypingStop);
    };
  }, [conversation?._id]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  function getSenderId(message) {
    if (!message?.senderId) return "";
    if (typeof message.senderId === "string") return message.senderId;
    return message.senderId._id || message.senderId.id || "";
  }

  function isSentByMe(message) {
    return getSenderId(message) === user?.id || getSenderId(message) === user?._id;
  }

  function send() {
    if (!input.trim() || !conversation?._id) return;
    getSocket().emit("message:send", { conversationId: conversation._id, message: input.trim() });
    setInput("");
  }

  return (
    <div className="bg-white border border-[#e6ddc9] rounded-lg overflow-hidden">
      <div className="bg-ink text-parchment px-5 py-4 flex items-center justify-between">
        <div>
          <div className="font-display text-base">LCOP Order Desk</div>
          <div className="text-xs text-sage flex items-center gap-1">
            <span className="w-2 h-2 rounded-full inline-block bg-sage" /> Connected
          </div>
        </div>
        {product && <span className="bg-gold text-ink text-[10px] font-mono uppercase px-2 py-1 rounded-sm">{product.code} · ₹{product.price}</span>}
      </div>
      <div className="h-80 overflow-y-auto px-5 py-4 flex flex-col gap-3">
        {messages.map((m) => {
          const sentByMe = isSentByMe(m);
          return (
            <div key={m._id} className={`flex ${sentByMe ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] px-3 py-2 rounded-md text-sm ${sentByMe ? "bg-wine text-parchment rounded-br-none" : "bg-[#F1EBDC] text-charcoal rounded-bl-none"}`}>
                {m.message}
                <div className={`text-[10px] mt-1 opacity-70 ${sentByMe ? "text-right" : "text-left"}`}>{new Date(m.createdAt).toLocaleTimeString()}</div>
              </div>
            </div>
          );
        })}
        {typing && <div className="text-xs text-charcoal">Typing…</div>}
        {quotations.map((q) => (
          <QuotationCard key={q._id} quotation={q} canRespond={user?.role === "USER"} />
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex items-center gap-2 px-4 py-3 border-t border-[#e6ddc9]">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="I need 500 cards, what's your best price?"
          className="flex-1 text-sm px-3 py-2 rounded-sm outline-none border border-[#e6ddc9]"
        />
        <button onClick={send} className="p-2.5 rounded-sm bg-wine text-parchment"><Send size={16} /></button>
      </div>
    </div>
  );
}
