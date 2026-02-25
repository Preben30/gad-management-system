import { ContentLayout } from "@/components/admin-panel/content-layout";
import { ProposalList } from "@/app/_features/gad/proposals/proposal-list";

export default function ProposalsPage() {
  return (
    <ContentLayout title="GAD Proposals">
      <ProposalList />
    </ContentLayout>
  );
}
