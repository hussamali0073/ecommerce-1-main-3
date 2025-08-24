import { Metadata } from "next";
import VisitsAnalytics from "./components/visits-analytics";
import VisitorsTable from "./components/visitors-table";

export const metadata: Metadata = {
  title: "Visits Dashboard",
  description: "Track and analyze website visitors",
};

export default async function VisitsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Website Visitors</h1>
      </div>

      <VisitsAnalytics />

      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">Recent Visitors</h2>
        <VisitorsTable />
      </div>
    </div>
  );
}
