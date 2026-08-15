import React, { createContext, useContext, useEffect, useState } from "react";
import { getSocket } from "../services/socket";
import { useAuth } from "./AuthContext";

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();
    socket.connect();
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    return () => {
      socket.off("connect");
      socket.off("disconnect");
    };
  }, [user]);

  return <ChatContext.Provider value={{ connected, socket: getSocket }}>{children}</ChatContext.Provider>;
}

export function useChat() {
  return useContext(ChatContext);
}
