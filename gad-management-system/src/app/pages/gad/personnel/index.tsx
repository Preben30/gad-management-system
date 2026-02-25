import { ContentLayout } from "@/components/admin-panel/content-layout";
import { PersonnelList } from "@/app/_features/gad/personnel/personnel-list";

export default function PersonnelPage() {
  return (
    <ContentLayout title="Personnel Management">
      <PersonnelList />
    </ContentLayout>
  );
}
