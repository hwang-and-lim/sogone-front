/** 앨범 정보를 불러오는 동안 보여 주는 자리 */
export function AlbumDetailSkeleton() {
  return (
    <div role="status" aria-label="앨범 정보를 불러오는 중" className="grid animate-pulse gap-6 md:grid-cols-2">
      <div className="mr-[13.8%] aspect-square rounded-[2px] bg-ink/10" />
      <div className="flex flex-col gap-4">
        <div className="h-11 w-3/4 rounded bg-ink/10" />
        <div className="h-5 w-32 rounded bg-ink/10" />
        <div className="h-32 rounded-[20px] bg-ink/10" />
      </div>
    </div>
  );
}
