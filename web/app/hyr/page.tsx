import type { Metadata } from "next";

// TODO(auth): sign-in is NOT implemented. How users identify against ERPNext is
// still an open decision (README, "Pyetje të hapura" #5):
//   - an ERPNext user account for each owner/staff member, or
//   - this app as a middle layer that keeps its own sessions and calls ERPNext
//     with the server API key (lib/erpnext.ts).
// Until then /banak, /dega and /portali are open placeholders with no data.

export const metadata: Metadata = { title: "Hyr" };

export default function SignInPage() {
  return (
    <main>
      <h1>Hyr</h1>
      <p>Hyrja në llogari nuk është ende aktive.</p>
    </main>
  );
}
