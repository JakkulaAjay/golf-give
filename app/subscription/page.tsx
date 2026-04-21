"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

type Subscription = {
  id: string;
  plan: "monthly" | "yearly";
  status: "active" | "past_due" | "cancelled" | "lapsed";
  current_period_start: string;
  current_period_end: string;
};

export default function SubscriptionPage() {
  const router = useRouter();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState(false);

  const fetchSubscription = async () => {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", authData.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      alert(error.message);
      return;
    }

    setSubscription(data || null);
  };

  useEffect(() => {
    fetchSubscription();
  }, []);

  const handleSubscribe = async () => {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    setLoading(true);

    const start = new Date();
    const end = new Date();

    if (selectedPlan === "monthly") {
      end.setMonth(end.getMonth() + 1);
    } else {
      end.setFullYear(end.getFullYear() + 1);
    }

    const { error: insertError } = await supabase.from("subscriptions").insert({
      user_id: authData.user.id,
      plan: selectedPlan,
      status: "active",
      current_period_start: start.toISOString(),
      current_period_end: end.toISOString(),
    });

    if (insertError) {
      setLoading(false);
      alert(insertError.message);
      return;
    }

    const { error: userUpdateError } = await supabase
      .from("users")
      .update({
        subscription_status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id);

    setLoading(false);

    if (userUpdateError) {
      alert(userUpdateError.message);
      return;
    }

    alert("Subscription activated");
    fetchSubscription();
    router.push("/dashboard");
  };

  const handleCancel = async () => {
    if (!subscription) return;

    const { error } = await supabase
      .from("subscriptions")
      .update({
        status: "cancelled",
        cancelled_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", subscription.id);

    if (error) {
      alert(error.message);
      return;
    }

    const { data: authData } = await supabase.auth.getUser();

    if (authData.user) {
      await supabase
        .from("users")
        .update({
          subscription_status: "cancelled",
          updated_at: new Date().toISOString(),
        })
        .eq("id", authData.user.id);
    }

    alert("Subscription cancelled");
    fetchSubscription();
  };

  return (
    <main>
      <div className="card">
        <h1 className="section-title">Subscription</h1>

        {subscription ? (
          <>
            <p><strong>Plan:</strong> {subscription.plan}</p>
            <p><strong>Status:</strong> {subscription.status}</p>
            <p><strong>Start:</strong> {new Date(subscription.current_period_start).toLocaleString()}</p>
            <p><strong>End:</strong> {new Date(subscription.current_period_end).toLocaleString()}</p>

            <br />

            {subscription.status === "active" ? (
              <button onClick={handleCancel}>
                Cancel Subscription
              </button>
            ) : (
              <>
                <p className="warning">
                  Your subscription is not active.
                </p>
                <p>You can create a new subscription below.</p>
              </>
            )}
          </>
        ) : (
          <>
            <p className="warning">No active subscription yet.</p>

            <br />

            <label>
              <input
                type="radio"
                name="plan"
                value="monthly"
                checked={selectedPlan === "monthly"}
                onChange={() => setSelectedPlan("monthly")}
              />
              {" "}Monthly Plan
            </label>

            <br /><br />

            <label>
              <input
                type="radio"
                name="plan"
                value="yearly"
                checked={selectedPlan === "yearly"}
                onChange={() => setSelectedPlan("yearly")}
              />
              {" "}Yearly Plan
            </label>

            <br /><br />

            <button onClick={handleSubscribe} disabled={loading}>
              {loading ? "Processing..." : "Activate Subscription"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}