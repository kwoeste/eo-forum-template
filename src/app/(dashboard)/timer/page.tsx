import { PageHeader } from "@/components/page-header";
import { TimerClient } from "./timer-client";

export default function TimerPage() {
  return (
    <div>
      <PageHeader
        title="Meeting Timer"
        description="Keep your forum meeting on track with section timers"
      />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <TimerClient />
      </div>
    </div>
  );
}
