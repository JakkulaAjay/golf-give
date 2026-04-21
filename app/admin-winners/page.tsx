"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Winner = {
  id: string;
  tier: string;
  matched_count: number;
  prize_amount: number;
  status: string;
  proof_url: string | null;
  admin_notes: string | null;
  user_id: string;
};

export default function AdminWinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const fetchWinners = async () => {
    const { data, error } = await supabase
      .from("winners")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
      setLoading(false);
      return;
    }

    setWinners(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchWinners();
  }, []);

  const updateWinnerStatus = async (
    winnerId: string,
    newStatus: "verified" | "rejected" | "paid"
  ) => {
    const { error } = await supabase
      .from("winners")
      .update({
        status: newStatus,
        admin_notes: notes[winnerId] || null,
        paid_at: newStatus === "paid" ? new Date().toISOString() : null,
      })
      .eq("id", winnerId);

    if (error) {
      alert(error.message);
      return;
    }

    alert(`Winner marked as ${newStatus}`);
    fetchWinners();
  };

  return (
    <main>
      <div className="card">
        <h1 className="section-title">Admin Winner Verification</h1>

        {loading ? (
          <p>Loading...</p>
        ) : winners.length === 0 ? (
          <p>No winners found</p>
        ) : (
          <ul>
            {winners.map((winner) => (
              <li key={winner.id}>
                <p><strong>Winner User ID:</strong> {winner.user_id}</p>
                <p><strong>Tier:</strong> {winner.tier}</p>
                <p><strong>Matched Count:</strong> {winner.matched_count}</p>
                <p><strong>Prize Amount:</strong> {winner.prize_amount}</p>
                <p><strong>Status:</strong> {winner.status}</p>
                <p><strong>Proof URL:</strong> {winner.proof_url || "No proof submitted"}</p>

                <br />

                <label>Admin Notes</label>
                <br />
                <input
                  type="text"
                  placeholder="Admin notes"
                  value={notes[winner.id] ?? winner.admin_notes ?? ""}
                  onChange={(e) =>
                    setNotes({
                      ...notes,
                      [winner.id]: e.target.value,
                    })
                  }
                  style={{ maxWidth: "350px" }}
                />

                <br /><br />

                <button onClick={() => updateWinnerStatus(winner.id, "verified")}>
                  Verify
                </button>

                <button
                  onClick={() => updateWinnerStatus(winner.id, "rejected")}
                  style={{ marginLeft: "10px" }}
                >
                  Reject
                </button>

                <button
                  onClick={() => updateWinnerStatus(winner.id, "paid")}
                  style={{ marginLeft: "10px" }}
                >
                  Mark Paid
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}