"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Winner = {
  id: string;
  tier: string;
  matched_count: number;
  prize_amount: number;
  status: string;
  proof_url: string | null;
};

export default function ProofPage() {
  const router = useRouter();
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [proofInputs, setProofInputs] = useState<Record<string, string>>({});

  const fetchWinners = async () => {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("winners")
      .select("*")
      .eq("user_id", authData.user.id)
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

  const handleSaveProof = async (winnerId: string) => {
    const proofUrl = proofInputs[winnerId];

    if (!proofUrl || !proofUrl.trim()) {
      alert("Please enter proof URL");
      return;
    }

    const { error } = await supabase
      .from("winners")
      .update({
        proof_url: proofUrl,
        status: "pending",
      })
      .eq("id", winnerId);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Proof submitted");
    fetchWinners();
  };

  return (
    <main style={{ padding: "20px" }}>
      <h1>Upload Winner Proof</h1>

      {loading ? (
        <p>Loading...</p>
      ) : winners.length === 0 ? (
        <p>No winnings found</p>
      ) : (
        <ul>
          {winners.map((winner) => (
            <li key={winner.id} style={{ marginBottom: "20px" }}>
              <p><strong>Tier:</strong> {winner.tier}</p>
              <p><strong>Prize Amount:</strong> {winner.prize_amount}</p>
              <p><strong>Status:</strong> {winner.status}</p>
              <p><strong>Existing Proof:</strong> {winner.proof_url || "No proof uploaded"}</p>

              <input
                type="text"
                placeholder="Paste proof URL"
                value={proofInputs[winner.id] ?? winner.proof_url ?? ""}
                onChange={(e) =>
                  setProofInputs({
                    ...proofInputs,
                    [winner.id]: e.target.value,
                  })
                }
                style={{ width: "400px" }}
              />
              <br /><br />

              <button onClick={() => handleSaveProof(winner.id)}>
                Save Proof
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}