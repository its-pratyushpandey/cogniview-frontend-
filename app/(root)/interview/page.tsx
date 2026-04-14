import React from 'react'
import dynamic from 'next/dynamic';
import { getCurrentUser } from '@/lib/actions/auth.action'

const InterviewAgent = dynamic(() => import('@/components/Agent'), {
    loading: () => (
        <div className="min-h-screen bg-background px-4 pb-12 pt-24">
            <div className="h-[calc(100vh-160px)] animate-pulse rounded-2xl border border-border/70 bg-card/70" />
        </div>
    ),
});

const InterviewPage = async () => {
    const user = await getCurrentUser();

    return (
        <>
            <InterviewAgent userName={user?.name || ''} userId={user?.id} type="generate" />
        </>
    )
}

export default InterviewPage
