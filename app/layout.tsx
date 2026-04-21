import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Golf & Give",
  description: "Golf performance, rewards, and charity platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header className="navbar">
          <div className="container nav-inner">
            <h1 className="logo">Golf & Give</h1>

            <nav className="nav-links">
              <Link href="/">Home</Link>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/scores">Scores</Link>
              <Link href="/charities">Charities</Link>
              <Link href="/subscription">Subscription</Link>
              <Link href="/draws">Draws</Link>
              <Link href="/winners">Winnings</Link>
              <Link href="/admin">Admin</Link>
            </nav>
          </div>
        </header>

        <main className="container page-content">{children}</main>
      </body>
    </html>
  );
}