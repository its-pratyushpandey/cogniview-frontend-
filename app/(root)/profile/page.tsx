import { redirect } from "next/navigation";
import { Mail, UserCircle2, BadgeCheck, Shield, IdCard, Sparkles } from "lucide-react";

import { getCurrentUser } from "@/lib/actions/auth.action";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Profile | Cogniview",
  description: "View your account details and profile summary",
};

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-card/75 p-6 shadow-xl shadow-black/20">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.2),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.12),transparent_35%)]"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Account Overview
            </div>
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">{user.name}</h1>
            <p className="mt-1 truncate text-sm text-muted-foreground">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              <BadgeCheck className="mr-1 h-3.5 w-3.5" />
              Active Session
            </Badge>
            <Badge variant="outline">
              <Shield className="mr-1 h-3.5 w-3.5" />
              Verified Account
            </Badge>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/80 bg-card/75 shadow-lg shadow-black/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserCircle2 className="h-5 w-5 text-primary" />
              Profile Details
            </CardTitle>
            <CardDescription>Core account information for the logged-in user</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-2xl border border-border/75 bg-secondary/55 p-3">
              <p className="text-xs text-muted-foreground">Display Name</p>
              <p className="mt-1 font-medium">{user.name}</p>
            </div>
            <div className="rounded-2xl border border-border/75 bg-secondary/55 p-3">
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="mt-1 flex items-center gap-2 font-medium">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {user.email}
              </p>
            </div>
            <div className="rounded-2xl border border-border/75 bg-secondary/55 p-3">
              <p className="text-xs text-muted-foreground">User ID</p>
              <p className="mt-1 flex items-center gap-2 font-mono text-xs sm:text-sm">
                <IdCard className="h-4 w-4 text-muted-foreground" />
                {user.id}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/80 bg-card/75 shadow-lg shadow-black/20">
          <CardHeader>
            <CardTitle className="text-lg">Account Status</CardTitle>
            <CardDescription>Snapshot of your current workspace context</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-2xl border border-accent/35 bg-accent/10 p-3 text-accent">
              <p className="font-semibold">You are signed in and ready to practice.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Explore interviews, coding playground, and adaptive prep from the menu.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border/75 bg-secondary/55 p-3">
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="mt-1 font-medium">Standard</p>
              </div>
              <div className="rounded-2xl border border-border/75 bg-secondary/55 p-3">
                <p className="text-xs text-muted-foreground">Region</p>
                <p className="mt-1 font-medium">Global</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
