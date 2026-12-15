import type { Metadata } from "next";

// Owner portal (mostly desktop, responsive).
// TODO(auth): restrict to business owners once sign-in is decided.

export const metadata: Metadata = { title: "Portali i pronarit" };

export default function OwnerPortalPage() {
  return (
    <main>
      <h1>Portali i pronarit</h1>
      <p>Këtu pronari do të shohë degët, raportet, pasqyrat mujore dhe faturat.</p>
    </main>
  );
}
