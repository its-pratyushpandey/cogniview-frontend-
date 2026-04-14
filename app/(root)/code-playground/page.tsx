import React from 'react';
import dynamic from 'next/dynamic';
import { getCurrentUserId } from '@/lib/actions/auth.action';
import { redirect } from 'next/navigation';

const CodePlayground = dynamic(() => import('@/components/CodePlayground'), {
  loading: () => (
    <div className="min-h-screen bg-background p-4 md:p-5">
      <div className="h-[calc(100vh-180px)] animate-pulse rounded-2xl border border-border/70 bg-card/70" />
    </div>
  ),
});

export const metadata = {
  title: 'Code Execution Playground | Cogniview',
  description: 'Practice DSA problems with live code execution, AI evaluation, and screen recording'
};

export default async function CodePlaygroundPage() {
  const userId = await getCurrentUserId();

  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <CodePlayground 
      userId={userId}
      mode="practice"
    />
  );
}
