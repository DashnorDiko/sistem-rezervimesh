import { Discover } from "@/components/discover";
import { PageColumn, SiteShell } from "@/components/site-shell";
import { listBusinesses } from "@/lib/demo-data";

// Figma: "Zbuloni (Desktop)" / "Zbuloni (Mobile)".

export default function DiscoverPage() {
  return (
    <SiteShell active="zbuloni">
      <PageColumn className="flex flex-col gap-6 py-6 md:gap-8 md:py-12">
        <Discover businesses={listBusinesses()} />
      </PageColumn>
    </SiteShell>
  );
}
