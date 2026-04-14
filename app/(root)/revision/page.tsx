import { getCurrentUserId } from "@/lib/actions/auth.action";
import { redirect } from "next/navigation";
import SmartRevisionMode from "@/components/SmartRevisionMode";

export default async function RevisionPage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="page-container">
      <SmartRevisionMode userId={userId} />
    </div>
  );
}
