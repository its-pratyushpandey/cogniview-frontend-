import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";

const TutorChat = dynamic(() => import("@/components/TutorChat"), {
  loading: () => (
    <div className="space-y-6">
      <div className="h-8 w-60 animate-pulse rounded-xl bg-muted/60" />
      <div className="h-[560px] animate-pulse rounded-2xl border border-border/70 bg-card/65" />
    </div>
  ),
});

interface PageProps {
  searchParams: Promise<{ subject?: string; topic?: string }>;
}

const TutorPage = async ({ searchParams }: PageProps) => {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);
  if (!user) redirect("/sign-in");

  const initialSubject = params.subject;
  const initialTopic = params.topic;

  return (
    <div className="page-container">
      <TutorChat
        userId={user.id}
        userName={user.name}
        initialSubject={initialSubject}
        initialTopic={initialTopic}
      />
    </div>
  );
};

export default TutorPage;
