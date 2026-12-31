/** 곡 정보를 불러오는 동안 보여 주는 자리 */
export function TrackDetailSkeleton() {
  return (
    <div
      role="status"
      aria-label="곡 정보를 불러오는 중"
      className="grid animate-pulse gap-6 md:grid-cols-[minmax(0,1fr)_340px]"
    >
      <div className="flex flex-col gap-4 md:pt-6 md:pr-6">
        <div className="flex items-center gap-4">
          <div className="size-[110px] rounded-sm bg-ink/10" />
          <div className="flex flex-col gap-2">
            <div className="h-9 w-56 rounded bg-ink/10" />
            <div className="h-5 w-24 rounded bg-ink/10" />
          </div>
        </div>
        <div className="h-[88px] rounded-[22px] bg-ink/10" />
      </div>
      <div className="h-80 rounded-[20px] bg-ink/10" />
    </div>
  );
}
