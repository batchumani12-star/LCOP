import { useEffect } from "react";
import { getSocket } from "../services/socket";
import toast from "react-hot-toast";

export default function useAdminNotifications() {
  useEffect(() => {
    const socket = getSocket();

    function onAdminNotification(data) {
      if (data.type === "new_message") {
        toast.success(`New message in conversation`, {
          duration: 5,
          onClick: () => {
            window.location.href = `/chat?conversationId=${data.conversationId}`;
          },
        });
      }
    }

    socket.on("admin:notification", onAdminNotification);

    return () => {
      socket.off("admin:notification", onAdminNotification);
    };
  }, []);
}
