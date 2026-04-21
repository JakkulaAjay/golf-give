"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

type UserRow = {
  id: string;
  email: string;
  subscription_status: string;
};

type ScoreRow = {
  user_id: string;
  score_value: number;
};

type DrawRow = {
  id: string;
  winning_numbers: number[] | null;
  prize_pool_total: number;
};

export default function AdminDrawPage() {
  const [loading, setLoading] = useState(false);

  const handleRunDraw = async () => {
    setLoading(true);

    const winningNumbers = [5, 12, 19, 27, 41];
    const prizePoolTotal = 1000;

    const today = new Date();
    const drawMonth = new Date(today.getFullYear(), today.getMonth(), 1)
      .toISOString()
      .split("T")[0];

    const { data: drawData, error: drawError } = await supabase
      .from("draws")
      .upsert(
        {
          draw_month: drawMonth,
          status: "published",
          draw_type: "random",
          winning_numbers: winningNumbers,
          prize_pool_total: prizePoolTotal,
          jackpot_rolled_over: false,
          published_at: new Date().toISOString(),
        },
        { onConflict: "draw_month" }
      )
      .select()
      .single();

    if (drawError) {
      alert(drawError.message);
      setLoading(false);
      return;
    }

    const draw = drawData as DrawRow;

    const { error: deleteOldWinnersError } = await supabase
      .from("winners")
      .delete()
      .eq("draw_id", draw.id);

    if (deleteOldWinnersError) {
      alert(deleteOldWinnersError.message);
      setLoading(false);
      return;
    }

    const { data: users, error: usersError } = await supabase
      .from("users")
      .select("id, email, subscription_status")
      .eq("subscription_status", "active");

    if (usersError) {
      alert(usersError.message);
      setLoading(false);
      return;
    }

    const activeUsers = (users || []) as UserRow[];

    const winnerRows: {
      draw_id: string;
      user_id: string;
      tier: "3-match" | "4-match" | "5-match";
      matched_count: number;
      prize_amount: number;
      status: "pending";
    }[] = [];

    for (const user of activeUsers) {
      const { data: scores, error: scoresError } = await supabase
        .from("scores")
        .select("user_id, score_value")
        .eq("user_id", user.id);

      if (scoresError) {
        alert(scoresError.message);
        setLoading(false);
        return;
      }

      const userScores = (scores || []) as ScoreRow[];
      const scoreValues = userScores.map((s) => s.score_value);

      const matchedNumbers = scoreValues.filter((score) =>
        winningNumbers.includes(score)
      );

      const matchedCount = matchedNumbers.length;

      if (matchedCount >= 3) {
        let tier: "3-match" | "4-match" | "5-match";

        if (matchedCount >= 5) {
          tier = "5-match";
        } else if (matchedCount === 4) {
          tier = "4-match";
        } else {
          tier = "3-match";
        }

        winnerRows.push({
          draw_id: draw.id,
          user_id: user.id,
          tier,
          matched_count: matchedCount > 5 ? 5 : matchedCount,
          prize_amount: 0,
          status: "pending",
        });
      }
    }

    const fiveMatchWinners = winnerRows.filter((w) => w.tier === "5-match");
    const fourMatchWinners = winnerRows.filter((w) => w.tier === "4-match");
    const threeMatchWinners = winnerRows.filter((w) => w.tier === "3-match");

    const fiveMatchPool = prizePoolTotal * 0.4;
    const fourMatchPool = prizePoolTotal * 0.35;
    const threeMatchPool = prizePoolTotal * 0.25;

    fiveMatchWinners.forEach((winner) => {
      winner.prize_amount =
        fiveMatchWinners.length > 0 ? fiveMatchPool / fiveMatchWinners.length : 0;
    });

    fourMatchWinners.forEach((winner) => {
      winner.prize_amount =
        fourMatchWinners.length > 0 ? fourMatchPool / fourMatchWinners.length : 0;
    });

    threeMatchWinners.forEach((winner) => {
      winner.prize_amount =
        threeMatchWinners.length > 0 ? threeMatchPool / threeMatchWinners.length : 0;
    });

    if (winnerRows.length > 0) {
      const { error: insertWinnersError } = await supabase
        .from("winners")
        .insert(winnerRows);

      if (insertWinnersError) {
        alert(insertWinnersError.message);
        setLoading(false);
        return;
      }
    }

    alert("Draw executed successfully");
    setLoading(false);
  };

  return (
    <main style={{ padding: "20px" }}>
      <h1>Run Monthly Draw</h1>
      <p>This is the temporary admin draw runner.</p>

      <button onClick={handleRunDraw} disabled={loading}>
        {loading ? "Running..." : "Run Draw"}
      </button>
    </main>
  );
}