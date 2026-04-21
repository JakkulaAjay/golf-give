"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

type Stats = {
  totalUsers: number;
  activeSubscribers: number;
  totalDraws: number;
  totalWinners: number;
  totalPrizePool: number;
};

export default function AdminPage() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    activeSubscribers: 0,
    totalDraws: 0,
    totalWinners: 0,
    totalPrizePool: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const { data: usersData, error: usersError } = await supabase
        .from("users")
        .select("id, subscription_status");

      if (usersError) {
        alert(usersError.message);
        setLoading(false);
        return;
      }

      const { data: drawsData, error: drawsError } = await supabase
        .from("draws")
        .select("id, prize_pool_total");

      if (drawsError) {
        alert(drawsError.message);
        setLoading(false);
        return;
      }

      const { data: winnersData, error: winnersError } = await supabase
        .from("winners")
        .select("id");

      if (winnersError) {
        alert(winnersError.message);
        setLoading(false);
        return;
      }

      const totalUsers = usersData?.length || 0;
      const activeSubscribers =
        usersData?.filter((u) => u.subscription_status === "active").length || 0;
      const totalDraws = drawsData?.length || 0;
      const totalWinners = winnersData?.length || 0;
      const totalPrizePool =
        drawsData?.reduce(
          (sum, draw) => sum + Number(draw.prize_pool_total || 0),
          0
        ) || 0;

      setStats({
        totalUsers,
        activeSubscribers,
        totalDraws,
        totalWinners,
        totalPrizePool,
      });

      setLoading(false);
    };

    fetchStats();
  }, []);

  return (
    <main>
      <div className="card">
        <h1 className="section-title">Admin Dashboard</h1>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid">
              <div className="stat-box">
                <h3>Total Users</h3>
                <p>{stats.totalUsers}</p>
              </div>

              <div className="stat-box">
                <h3>Active Subscribers</h3>
                <p>{stats.activeSubscribers}</p>
              </div>

              <div className="stat-box">
                <h3>Total Draws</h3>
                <p>{stats.totalDraws}</p>
              </div>

              <div className="stat-box">
                <h3>Total Winners</h3>
                <p>{stats.totalWinners}</p>
              </div>

              <div className="stat-box">
                <h3>Total Prize Pool</h3>
                <p>{stats.totalPrizePool}</p>
              </div>
            </div>

            <br />

            {/* Quick Links */}
            <h2 className="section-title">Quick Links</h2>

            <p><Link href="/admin-users">Manage Users</Link></p>
            <p><Link href="/admin-draw">Run Draw</Link></p>
            <p><Link href="/admin-winners">Manage Winners</Link></p>
            <p><Link href="/draws">View Published Draws</Link></p>
            <p><Link href="/winners">View User Winnings</Link></p>
          </>
        )}
      </div>
    </main>
  );
}