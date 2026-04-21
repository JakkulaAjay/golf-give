"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  charity_id: string | null;
  charity_pct: number;
  subscription_status: string;
};

type Score = {
  id: string;
  score_value: number;
  score_date: string;
};

type Charity = {
  id: string;
  name: string;
};

type Subscription = {
  id: string;
  plan: string;
  status: string;
  current_period_start: string;
  current_period_end: string;
};

export default function DashboardPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [scores, setScores] = useState<Score[]>([]);
  const [charity, setCharity] = useState<Charity | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const getDashboardData = async () => {
      const { data: authData, error: authError } = await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.push("/login");
        return;
      }

      const user = authData.user;

      const { data: profileData, error: profileError } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        alert(profileError.message);
        setLoading(false);
        return;
      }

      if (profileData) {
        setProfile(profileData as Profile);

        if (profileData.charity_id) {
          const { data: charityData } = await supabase
            .from("charities")
            .select("id, name")
            .eq("id", profileData.charity_id)
            .maybeSingle();

          if (charityData) {
            setCharity(charityData as Charity);
          }
        }
      }

      const { data: subscriptionData } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (subscriptionData) {
        setSubscription(subscriptionData as Subscription);
      }

      const { data: scoresData, error: scoresError } = await supabase
        .from("scores")
        .select("*")
        .eq("user_id", user.id)
        .order("score_date", { ascending: false });

      if (scoresError) {
        alert(scoresError.message);
        setLoading(false);
        return;
      }

      setScores(scoresData || []);
      setLoading(false);
    };

    getDashboardData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <main>
      <h1 className="section-title">Dashboard</h1>

      {loading ? (
        <p>Loading...</p>
      ) : profile ? (
        <>
          <div className="card">
            <h2>Profile</h2>
            <p><strong>Name:</strong> {profile.full_name}</p>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Role:</strong> {profile.role}</p>
            <p><strong>Charity:</strong> {charity ? charity.name : "Not selected"}</p>
            <p><strong>Charity %:</strong> {profile.charity_pct}</p>
            <p><strong>User Subscription Status:</strong> {profile.subscription_status}</p>

            <br />

            <p><Link href="/charities">Choose / Update Charity</Link></p>
          </div>

          <div className="card">
            <h2>Subscription Details</h2>
            {subscription ? (
              <>
                <p><strong>Plan:</strong> {subscription.plan}</p>
                <p><strong>Status:</strong> {subscription.status}</p>
                <p><strong>Start:</strong> {new Date(subscription.current_period_start).toLocaleString()}</p>
                <p><strong>End:</strong> {new Date(subscription.current_period_end).toLocaleString()}</p>

                {subscription.status !== "active" && (
                  <p className="warning">
                    Your subscription is not active. Score management is restricted.
                  </p>
                )}
              </>
            ) : (
              <>
                <p>No subscription yet</p>
                <p className="warning">
                  You need an active subscription to manage scores.
                </p>
              </>
            )}

            <br />
            <p><Link href="/subscription">Manage Subscription</Link></p>
          </div>

          <div className="card">
            <h2>My Latest Scores</h2>

            {scores.length === 0 ? (
              <p>No scores added yet</p>
            ) : (
              <ul>
                {scores.map((score) => (
                  <li key={score.id}>
                    {score.score_value} - {score.score_date}
                  </li>
                ))}
              </ul>
            )}

            <p style={{ marginTop: "16px" }}>
              <Link href="/scores">Manage Scores</Link>
            </p>
          </div>

          <div className="card">
            <button onClick={handleLogout}>Logout</button>
          </div>
        </>
      ) : (
        <p>No profile found</p>
      )}
    </main>
  );
}