import { notFound } from "next/navigation";
import type { AnalyticsSection } from "@/types/analytics";
import { AnalyticsSectionView } from "@/features/analytics/AnalyticsSectionView";

const SECTIONS: AnalyticsSection[] = ["revenue", "users", "traffic"];

export default function AnalyticsSectionPage({
  params,
}: {
  params: { section: string };
}) {
  const section = params.section as AnalyticsSection;
  if (!SECTIONS.includes(section)) return notFound();

  return <AnalyticsSectionView section={section} />;
}

