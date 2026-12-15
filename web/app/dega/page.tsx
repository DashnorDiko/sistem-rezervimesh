import type { Metadata } from "next";

// Branch panel for branch managers (computer or tablet).
// TODO(auth): restrict to branch managers once sign-in is decided.

export const metadata: Metadata = { title: "Paneli i degës" };

export default function BranchPage() {
  return (
    <main>
      <h1>Paneli i degës</h1>
      <p>Këtu menaxheri i degës do të shohë vizitat, shpërblimet dhe stafin.</p>
    </main>
  );
}
