"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

type Winner = {
  id: string;
  tier: string;
  matched_count: number;
  prize_amount: number;
  status: string;
  created_at: string;
};

export default function WinnersPage() {
  const router = useRouter();
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

    fetchWinners();
  }, [router]);

  return (
    <main>
      <div className="card">
        <h1 className="section-title">My Winnings</h1>

        {loading ? (
          <p>Loading...</p>
        ) : winners.length === 0 ? (
          <p>No winnings yet</p>
        ) : (
          <ul>
            {winners.map((winner) => (
              <li key={winner.id}>
                <p><strong>Tier:</strong> {winner.tier}</p>
                <p><strong>Matched Count:</strong> {winner.matched_count}</p>
                <p><strong>Prize Amount:</strong> {winner.prize_amount}</p>
                <p><strong>Status:</strong> {winner.status}</p>
                <p>
                  <strong>Date:</strong>{" "}
                  {new Date(winner.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}