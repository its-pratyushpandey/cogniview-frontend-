import { Metadata } from "next";
import dynamic from "next/dynamic";
import { redirect } from "next/navigation";

import { getCurrentUserId } from "@/lib/actions/auth.action";

const EngineeringChatbot = dynamic(() => import("@/components/EngineeringChatbot"), {
  loading: () => (
    <div className="space-y-6">
      <div className="h-8 w-60 animate-pulse rounded-xl bg-muted/60" />
      <div className="h-[560px] animate-pulse rounded-2xl border border-border/70 bg-card/65" />
    </div>
  ),
});

export const metadata: Metadata = {
  title: "Engineering Assistant | Cogniview",
  description: "AI-powered engineering chatbot for CS topics and interview preparation",
};

const EngineeringChatPage = async () => {
  const userId = await getCurrentUserId();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="engineering-chat-page">
      <div className="page-container">
        <EngineeringChatbot userId={userId} />
      </div>
    </div>
  );
};

export default EngineeringChatPage;
