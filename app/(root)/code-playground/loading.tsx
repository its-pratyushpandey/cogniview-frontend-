export default function CodePlaygroundLoading() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-5">
      <div className="mb-5 h-28 animate-pulse rounded-2xl border border-border/70 bg-card/70" />

      <div className="grid h-[calc(100vh-220px)] grid-cols-1 gap-5 xl:grid-cols-[minmax(340px,420px)_minmax(0,1fr)_minmax(320px,380px)]">
        <div className="grid min-h-[620px] grid-rows-[0.9fr_1fr] gap-4 rounded-2xl border border-border/70 bg-card/70 p-3 xl:min-h-0">
          <div className="animate-pulse rounded-xl border border-border/60 bg-secondary/60" />
          <div className="animate-pulse rounded-xl border border-border/60 bg-secondary/55" />
        </div>

        <div className="min-h-[500px] rounded-2xl border border-border/70 bg-card/70 p-3">
          <div className="mb-3 h-12 animate-pulse rounded-xl border border-border/60 bg-secondary/60" />
          <div className="h-[calc(100%-60px)] animate-pulse rounded-xl border border-border/60 bg-secondary/45" />
        </div>

        <div className="min-h-[420px] rounded-2xl border border-border/70 bg-card/70 p-3">
          <div className="mb-3 h-28 animate-pulse rounded-xl border border-border/60 bg-secondary/60" />
          <div className="mb-3 h-12 animate-pulse rounded-xl border border-border/60 bg-secondary/60" />
          <div className="h-[calc(100%-164px)] animate-pulse rounded-xl border border-border/60 bg-secondary/45" />
        </div>
      </div>
    </div>
  );
}
