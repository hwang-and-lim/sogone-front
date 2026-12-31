import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";

export function ReviewRowsSkeleton() {
  return (
    <SkeletonGroup label="리뷰를 불러오는 중" className="flex flex-col gap-6 pt-4">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <SkeletonBox className="size-8 rounded-full" />
            <SkeletonBox className="h-4 w-24 rounded" />
          </div>
          <SkeletonBox className="h-4 w-full rounded" />
          <SkeletonBox className="h-4 w-2/3 rounded" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
