import { ContentLayout } from "@/components/admin-panel/content-layout";
import { EvaluationList } from "@/app/_features/gad/evaluation/evaluation-list";

export default function EvaluationPage() {
  return (
    <ContentLayout title="Evaluation Reports">
      <EvaluationList />
    </ContentLayout>
  );
}
