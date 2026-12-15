import type { Metadata } from "next";
import { Suspense } from "react";
import { ReservationDetails } from "@/components/reservation-details";

export const metadata: Metadata = {
  title: "Rezervimi",
  robots: { index: false, follow: false },
};

export default function ReservationPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4 py-10 md:px-8">
      <Suspense
        fallback={
          <div aria-busy className="h-[460px] w-full max-w-[512px] motion-safe:animate-pulse rounded-2xl border border-line bg-surface" />
        }
      >
        <ReservationDetails />
      </Suspense>
    </div>
  );
}
