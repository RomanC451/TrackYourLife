import { createFileRoute } from "@tanstack/react-router";

import PageCard from "@/components/common/PageCard";
import GuitarTabPracticeHistoryPage from "@/features/guitar-tabs/components/GuitarTabPracticeHistoryPage";

export const Route = createFileRoute(
  "/_authenticated/_sidebarPageLayout/_navbarPageLayout/guitar-tabs/history",
)({
  component: () => (
    <PageCard>
      <GuitarTabPracticeHistoryPage />
    </PageCard>
  ),
});
