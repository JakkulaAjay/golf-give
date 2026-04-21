"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Draw = {
  id: string;
  draw_month: string;
  status: string;
  draw_type: string;
  winning_numbers: number[] | null;
  prize_pool_total: number;
  jackpot_rolled_over: boolean;
};

export default function DrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDraws = async () => {
      const { data, error } = await supabase
        .from("draws")
        .select("*")
        .eq("status", "published")
        .order("draw_month", { ascending: false });

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      setDraws((data as Draw[]) || []);
      setLoading(false);
    };

    fetchDraws();
  }, []);

  return (
    <main>
      <div className="card">
        <h1 className="section-title">Published Draws</h1>

        {loading ? (
          <p>Loading...</p>
        ) : draws.length === 0 ? (
          <p>No published draws yet</p>
        ) : (
          <ul>
            {draws.map((draw) => (
              <li key={draw.id}>
                <p><strong>Month:</strong> {draw.draw_month}</p>
                <p><strong>Type:</strong> {draw.draw_type}</p>
                <p><strong>Status:</strong> {draw.status}</p>
                <p>
                  <strong>Winning Numbers:</strong>{" "}
                  {draw.winning_numbers
                    ? draw.winning_numbers.join(", ")
                    : "No numbers"}
                </p>
                <p><strong>Prize Pool:</strong> {draw.prize_pool_total}</p>
                <p>
                  <strong>Jackpot Rolled Over:</strong>{" "}
                  {draw.jackpot_rolled_over ? "Yes" : "No"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}