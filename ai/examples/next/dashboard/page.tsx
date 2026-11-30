import { DashboardContent } from "../_ui/dashboard";
import { DemoShell } from "../_ui/shell";

export const metadata = { title: "Tổng quan · AdTRUE" };

export default function Page() {
  return (
    <DemoShell current="dashboard">
      <DashboardContent />
    </DemoShell>
  );
}
