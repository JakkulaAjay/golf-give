"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";

type Charity = {
  id: string;
  name: string;
  description: string;
  website_url: string;
  is_featured: boolean;
};

export default function CharitiesPage() {
  const router = useRouter();
  const [charities, setCharities] = useState<Charity[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCharityId, setSelectedCharityId] = useState("");
  const [charityPct, setCharityPct] = useState("10");
  const [loading, setLoading] = useState(false);

  const fetchCharities = async () => {
    const { data, error } = await supabase
      .from("charities")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setCharities(data || []);
  };

  const fetchUserSelection = async () => {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("users")
      .select("charity_id, charity_pct")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (error) {
      alert(error.message);
      return;
    }

    if (data) {
      setSelectedCharityId(data.charity_id || "");
      setCharityPct(String(data.charity_pct ?? 10));
    }
  };

  useEffect(() => {
    fetchCharities();
    fetchUserSelection();
  }, []);

  const handleSaveCharity = async () => {
    const pct = Number(charityPct);

    if (pct < 10 || pct > 100) {
      alert("Charity percentage must be between 10 and 100");
      return;
    }

    const { data: authData } = await supabase.auth.getUser();

    if (!authData.user) {
      router.push("/login");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("users")
      .update({
        charity_id: selectedCharityId || null,
        charity_pct: pct,
        updated_at: new Date().toISOString(),
      })
      .eq("id", authData.user.id);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Charity selection saved");
    router.push("/dashboard");
  };

  const filteredCharities = charities.filter((charity) =>
    charity.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main>
      <div className="card">
        <h1 className="section-title">Choose Charity</h1>

        <input
          type="text"
          placeholder="Search charity"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <br /><br />

        {filteredCharities.length === 0 ? (
          <p>No charities found</p>
        ) : (
          <ul>
            {filteredCharities.map((charity) => (
              <li key={charity.id}>
                <label>
                  <input
                    type="radio"
                    name="charity"
                    value={charity.id}
                    checked={selectedCharityId === charity.id}
                    onChange={(e) => setSelectedCharityId(e.target.value)}
                  />
                  <strong style={{ marginLeft: "8px" }}>
                    {charity.name}
                  </strong>
                </label>

                <p>{charity.description}</p>

                {charity.website_url && (
                  <a
                    href={charity.website_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit Website
                  </a>
                )}

                {charity.is_featured && (
                  <p className="success">Featured Charity</p>
                )}
              </li>
            ))}
          </ul>
        )}

        <br />

        <label>Contribution Percentage (minimum 10%)</label>
        <br />
        <input
          type="number"
          min="10"
          max="100"
          value={charityPct}
          onChange={(e) => setCharityPct(e.target.value)}
        />

        <br /><br />

        <button onClick={handleSaveCharity} disabled={loading}>
          {loading ? "Saving..." : "Save Charity Selection"}
        </button>
      </div>
    </main>
  );
}