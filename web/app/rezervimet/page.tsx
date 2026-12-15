import type { Metadata } from "next";
import { Suspense } from "react";
import { MyReservations } from "@/components/my-reservations";
import { PageColumn, SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "Rezervimet e mia" };

export default function MyReservationsPage() {
  return (
    <SiteShell active="rezervimet">
      <PageColumn className="flex flex-col gap-6 py-6 md:gap-8 md:py-12">
        <Suspense
          fallback={
            <>
              <h1 className="font-display text-[28px] leading-[34px] md:text-[32px] md:leading-[38px]">
                Rezervimet e mia
              </h1>
              <div aria-busy className="grid gap-4 md:grid-cols-2 md:gap-6">
                <div className="h-[170px] motion-safe:animate-pulse rounded-xl border border-line bg-surface" />
                <div className="h-[170px] motion-safe:animate-pulse rounded-xl border border-line bg-surface" />
              </div>
            </>
          }
        >
          <MyReservations />
        </Suspense>
      </PageColumn>
    </SiteShell>
  );
}
