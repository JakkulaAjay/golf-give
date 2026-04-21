"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type UserRow = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  charity_pct: number;
  subscription_status: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [editId, setEditId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState("");
  const [editCharityPct, setEditCharityPct] = useState("");
  const [editSubscriptionStatus, setEditSubscriptionStatus] = useState("");

  const fetchUsers = async () => {
    const { data, error } = await supabase
      .from("users")
      .select("id, email, full_name, role, charity_pct, subscription_status")
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setUsers((data as UserRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const startEdit = (user: UserRow) => {
    setEditId(user.id);
    setEditRole(user.role);
    setEditCharityPct(String(user.charity_pct));
    setEditSubscriptionStatus(user.subscription_status);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditRole("");
    setEditCharityPct("");
    setEditSubscriptionStatus("");
  };

  const handleSave = async (id: string) => {
    const pct = Number(editCharityPct);

    if (pct < 10 || pct > 100) {
      alert("Charity % must be between 10 and 100");
      return;
    }

    const { error } = await supabase
      .from("users")
      .update({
        role: editRole,
        charity_pct: pct,
        subscription_status: editSubscriptionStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    alert("User updated");
    cancelEdit();
    fetchUsers();
  };

  return (
    <main>
      <div className="card">
        <h1 className="section-title">Admin User Management</h1>

        {loading ? (
          <p>Loading...</p>
        ) : users.length === 0 ? (
          <p>No users found</p>
        ) : (
          <ul>
            {users.map((user) => (
              <li key={user.id}>
                {editId === user.id ? (
                  <>
                    <p><strong>Name:</strong> {user.full_name}</p>
                    <p><strong>Email:</strong> {user.email}</p>

                    <br />

                    <label>Role:</label>
                    <br />
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                    >
                      <option value="subscriber">subscriber</option>
                      <option value="admin">admin</option>
                    </select>

                    <br /><br />

                    <label>Charity %:</label>
                    <br />
                    <input
                      type="number"
                      value={editCharityPct}
                      onChange={(e) => setEditCharityPct(e.target.value)}
                    />

                    <br /><br />

                    <label>Subscription Status:</label>
                    <br />
                    <select
                      value={editSubscriptionStatus}
                      onChange={(e) => setEditSubscriptionStatus(e.target.value)}
                    >
                      <option value="active">active</option>
                      <option value="inactive">inactive</option>
                      <option value="lapsed">lapsed</option>
                      <option value="cancelled">cancelled</option>
                    </select>

                    <br /><br />

                    <button onClick={() => handleSave(user.id)}>Save</button>
                    <button onClick={cancelEdit} style={{ marginLeft: "10px" }}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <p><strong>Name:</strong> {user.full_name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> {user.role}</p>
                    <p><strong>Charity %:</strong> {user.charity_pct}</p>
                    <p><strong>Subscription Status:</strong> {user.subscription_status}</p>

                    <br />

                    <button onClick={() => startEdit(user)}>Edit User</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}