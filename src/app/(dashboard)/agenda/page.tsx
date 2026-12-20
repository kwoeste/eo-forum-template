import { PageHeader } from "@/components/page-header";
import { AgendaClient } from "./agenda-client";

export default function AgendaPage() {
  return (
    <div>
      <PageHeader
        title="Meeting Agenda"
        description="Customize and view your forum meeting agenda"
      />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <AgendaClient />
      </div>
    </div>
  );
}
