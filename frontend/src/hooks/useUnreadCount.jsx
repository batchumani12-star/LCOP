import { useEffect, useState } from "react";
import api from "../services/api";

export default function useUnreadCount(pollInterval = 15000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await api.get("/conversations/unread-count");
        if (!mounted) return;
        setCount(res.data?.data?.unreadCount || 0);
      } catch (err) {
        // ignore
      }
    }
    load();
    const id = setInterval(load, pollInterval);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [pollInterval]);

  return count;
}
