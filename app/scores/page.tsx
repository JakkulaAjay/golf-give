"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Score = {
  id: string;
  score_value: number;
  score_date: string;
};

type Subscription = {
  id: string;
  plan: "monthly" | "yearly";
  status: "active" | "past_due" | "cancelled" | "lapsed";
  current_period_start: string;
  current_period_end: string;
};

export default function ScoresPage() {
  const router = useRouter();

  const [scores, setScores] = useState<Score[]>([]);
  const [scoreValue, setScoreValue] = useState("");
  const [scoreDate, setScoreDate] = useState("");
  const [loading, setLoading] = useState(false);

  const [editId, setEditId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editDate, setEditDate] = useState("");

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [checkingAccess, setCheckingAccess] = useState(true);

  const fetchScoresAndSubscription = async () => {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const userId = authData.user.id;

    const { data: subData, error: subError } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError) {
      alert(subError.message);
      setCheckingAccess(false);
      return;
    }

    setSubscription(subData || null);

    if (!subData || subData.status !== "active") {
      setScores([]);
      setCheckingAccess(false);
      return;
    }

    const { data, error } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", userId)
      .order("score_date", { ascending: false });

    if (error) {
      alert(error.message);
      setCheckingAccess(false);
      return;
    }

    setScores(data || []);
    setCheckingAccess(false);
  };

  useEffect(() => {
    fetchScoresAndSubscription();
  }, []);

  const handleAddScore = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!subscription || subscription.status !== "active") {
      alert("Only active subscribers can add scores");
      setLoading(false);
      return;
    }

    const value = Number(scoreValue);

    if (value < 1 || value > 45) {
      alert("Score must be between 1 and 45");
      setLoading(false);
      return;
    }

    if (!scoreDate) {
      alert("Please select a date");
      setLoading(false);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const userId = authData.user.id;

    const { data: existingSameDate } = await supabase
      .from("scores")
      .select("id")
      .eq("user_id", userId)
      .eq("score_date", scoreDate)
      .maybeSingle();

    if (existingSameDate) {
      alert("A score already exists for this date");
      setLoading(false);
      return;
    }

    const { data: existingScores, error: fetchError } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", userId)
      .order("score_date", { ascending: true });

    if (fetchError) {
      alert(fetchError.message);
      setLoading(false);
      return;
    }

    if (existingScores && existingScores.length >= 5) {
      const oldestScore = existingScores[0];

      const { error: deleteError } = await supabase
        .from("scores")
        .delete()
        .eq("id", oldestScore.id);

      if (deleteError) {
        alert(deleteError.message);
        setLoading(false);
        return;
      }
    }

    const { error: insertError } = await supabase.from("scores").insert({
      user_id: userId,
      score_value: value,
      score_date: scoreDate,
    });

    if (insertError) {
      alert(insertError.message);
      setLoading(false);
      return;
    }

    setScoreValue("");
    setScoreDate("");
    setLoading(false);
    fetchScoresAndSubscription();
  };

  const startEdit = (score: Score) => {
    setEditId(score.id);
    setEditValue(String(score.score_value));
    setEditDate(score.score_date);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditValue("");
    setEditDate("");
  };

  const handleUpdateScore = async (id: string) => {
    if (!subscription || subscription.status !== "active") {
      alert("Only active subscribers can edit scores");
      return;
    }

    const value = Number(editValue);

    if (value < 1 || value > 45) {
      alert("Score must be between 1 and 45");
      return;
    }

    if (!editDate) {
      alert("Please select a date");
      return;
    }

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const userId = authData.user.id;

    const { data: duplicateRow } = await supabase
      .from("scores")
      .select("id")
      .eq("user_id", userId)
      .eq("score_date", editDate)
      .neq("id", id)
      .maybeSingle();

    if (duplicateRow) {
      alert("Another score already exists for this date");
      return;
    }

    const { error } = await supabase
      .from("scores")
      .update({
        score_value: value,
        score_date: editDate,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    cancelEdit();
    fetchScoresAndSubscription();
  };

  const handleDeleteScore = async (id: string) => {
    if (!subscription || subscription.status !== "active") {
      alert("Only active subscribers can delete scores");
      return;
    }

    const ok = confirm("Are you sure you want to delete this score?");
    if (!ok) return;

    const { error } = await supabase.from("scores").delete().eq("id", id);

    if (error) {
      alert(error.message);
      return;
    }

    fetchScoresAndSubscription();
  };

  return (
    <main>
      <div className="card">
        <h1 className="section-title">My Scores</h1>

        {checkingAccess ? (
          <p>Checking subscription access...</p>
        ) : !subscription || subscription.status !== "active" ? (
          <>
            <p className="warning">
              Only active subscribers can manage scores.
            </p>
            <p>
              <Link href="/subscription">Go to Subscription</Link>
            </p>
          </>
        ) : (
          <>
            <p><strong>Active Plan:</strong> {subscription.plan}</p>
            <p><strong>Status:</strong> {subscription.status}</p>

            <br />

            <form onSubmit={handleAddScore}>
              <input
                type="number"
                placeholder="Enter score (1-45)"
                value={scoreValue}
                onChange={(e) => setScoreValue(e.target.value)}
              />
              <br /><br />

              <input
                type="date"
                value={scoreDate}
                onChange={(e) => setScoreDate(e.target.value)}
              />
              <br /><br />

              <button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Add Score"}
              </button>
            </form>

            <br />

            <h2>Latest Scores</h2>

            {scores.length === 0 ? (
              <p>No scores yet</p>
            ) : (
              <ul>
                {scores.map((score) => (
                  <li key={score.id}>
                    {editId === score.id ? (
                      <>
                        <input
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                        />
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          style={{ marginLeft: "10px" }}
                        />
                        <button onClick={() => handleUpdateScore(score.id)}>
                          Save
                        </button>
                        <button onClick={cancelEdit} style={{ marginLeft: "10px" }}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        {score.score_value} - {score.score_date}
                        <button
                          onClick={() => startEdit(score)}
                          style={{ marginLeft: "10px" }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteScore(score.id)}
                          style={{ marginLeft: "10px" }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}