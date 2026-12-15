import type { Metadata, Viewport } from "next";
import { Suspense } from "react";

// Public page opened from the customer's QR code. Mobile-first.
//
// TODO(karta): [id] must be an unguessable random token stored on the card,
// NOT the ERPNext document name (e.g. KARTA-0001), otherwise anyone could
// enumerate other customers' cards. Plan the card DocType with this field.

export const metadata: Metadata = {
  title: "Karta e klientit",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function CardPage({ params }: PageProps<"/karta/[id]">) {
  return (
    <main>
      <h1>Karta e klientit</h1>
      <Suspense fallback={<p>Duke u ngarkuar…</p>}>
        <CardId params={params} />
      </Suspense>
    </main>
  );
}

async function CardId({ params }: Pick<PageProps<"/karta/[id]">, "params">) {
  const { id } = await params;
  return <p>Karta: {id}</p>;
}
