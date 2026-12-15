import type { Metadata } from "next";

// Counter screen for staff (tablet or monitor, large text).
// TODO(auth): restrict to authorized branch staff once sign-in is decided.

export const metadata: Metadata = { title: "Ekrani i banakut" };

export default function CounterPage() {
  return (
    <main>
      <h1>Ekrani i banakut</h1>
      <p>Këtu stafi do të skanojë kartën e klientit dhe do të regjistrojë vizitën.</p>
    </main>
  );
}
