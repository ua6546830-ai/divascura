"use client";
import { Chat } from "@/components/Chat";
import { PageHead } from "@/components/ui";
import { PatientSwitcher } from "@/components/PatientSwitcher";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHead kicker="Agentic AI · DiBot + Heartline, evolved" title="Ask about sugar, BP or medicines" sub="Orchestrator → specialist agents → tools over the shared record → grounded answer. Safety rules always run first." right={<PatientSwitcher />} />
      <Chat />
    </div>
  );
}
