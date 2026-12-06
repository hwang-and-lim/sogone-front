/** 홈을 불러오는 동안 보여 주는 뼈대 */
export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="홈을 불러오는 중" className="flex animate-pulse flex-col gap-10 sm:gap-14">
      <div className="h-6 w-72 rounded-full bg-ink/5" />
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,340px)_1fr] md:gap-10">
        <div className="aspect-square w-full max-w-[290px] rounded-sm bg-ink/5" />
        <div className="space-y-4">
          <div className="h-4 w-24 rounded-full bg-ink/5" />
          <div className="h-11 w-80 max-w-full rounded-2xl bg-ink/5" />
          <div className="h-5 w-32 rounded-full bg-ink/5" />
          <div className="h-12 w-64 rounded-full bg-ink/5" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-[56px] rounded-sm bg-ink/5" />
        ))}
      </div>
    </div>
  );
}
