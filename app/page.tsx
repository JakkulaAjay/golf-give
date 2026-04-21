import Link from "next/link";

export default function Home() {
  return (
    <main>
      <section className="card">
        <h1 className="section-title">Golf & Give</h1>
        <p>
          A subscription-based platform that combines golf scores, monthly draws,
          rewards, and charity contributions.
        </p>
        <br />
        <p>
          Subscribe, enter your latest scores, participate in draws, and support
          your chosen charity.
        </p>
      </section>

      <section className="grid">
        <div className="stat-box">
          <h3>Get Started</h3>
          <p><Link href="/signup">Create Account</Link></p>
          <p><Link href="/login">Login</Link></p>
        </div>

        <div className="stat-box">
          <h3>User Area</h3>
          <p><Link href="/dashboard">Dashboard</Link></p>
          <p><Link href="/scores">Scores</Link></p>
          <p><Link href="/charities">Charities</Link></p>
          <p><Link href="/subscription">Subscription</Link></p>
        </div>

        <div className="stat-box">
          <h3>Rewards</h3>
          <p><Link href="/draws">Published Draws</Link></p>
          <p><Link href="/winners">My Winnings</Link></p>
          <p><Link href="/proof">Winner Proof</Link></p>
        </div>

        <div className="stat-box">
          <h3>Admin</h3>
          <p><Link href="/admin">Admin Dashboard</Link></p>
          <p><Link href="/admin-users">Manage Users</Link></p>
          <p><Link href="/admin-draw">Run Draw</Link></p>
          <p><Link href="/admin-winners">Manage Winners</Link></p>
        </div>
      </section>
    </main>
  );
}