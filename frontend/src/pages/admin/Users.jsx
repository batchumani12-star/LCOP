import React, { useEffect, useState } from "react";
import api from "../../services/api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/users").then((res) => setUsers(res.data.data.users)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h3 className="font-display text-xl text-ink mb-4">Registered users</h3>
      {loading && <div className="text-sm text-charcoal">Loading...</div>}
      <div className="bg-white border border-[#e6ddc9] rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead><tr className="text-left text-charcoal"><th className="px-4 py-2">Name</th><th className="px-4 py-2">Email</th><th className="px-4 py-2">Role</th><th className="px-4 py-2">Joined</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-[#f0ead9]">
                <td className="px-4 py-2">{u.name}</td>
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2">{u.role}</td>
                <td className="px-4 py-2">{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
