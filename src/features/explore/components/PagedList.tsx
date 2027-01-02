"use client";

import { type ReactNode, useCallback, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon } from "@/components/ui/icons";
import { useAsync } from "@/hooks/useAsync";
import type { Page } from "@/lib/api/types";
import { RowsSkeleton } from "./items";

type PagedListProps<T, P extends Page<T>> = {
  /** 바뀌지 않는 함수여야 해요. 조건이 바뀌면 key를 바꿔서 새로 그려 주세요 */
  fetchPage: (page: number) => Promise<P>;
  getKey: (item: T) => string | number;
  renderItem?: (item: T) => ReactNode;
  /** 묶어서 보여 줄 때처럼 목록 전체를 직접 그릴 때. renderItem 대신 써요 */
  renderList?: (items: T[]) => ReactNode;
  listClassName?: string;
  empty: ReactNode;
  errorMessage: (error: unknown) => string;
  /** 목록 위에 보일 내용 (전체 개수 등) */
  header?: (first: P) => ReactNode;
  /** 첫 페이지를 불러오는 동안 보일 자리. 없으면 줄 모양 */
  skeleton?: ReactNode;
};

/** 첫 페이지를 불러오고, "더 보기"를 누를 때마다 다음 페이지를 붙여요 */
export function PagedList<T, P extends Page<T> = Page<T>>({
  fetchPage,
  getKey,
  renderItem,
  renderList,
  listClassName = "flex flex-col gap-0.5",
  empty,
  errorMessage,
  header,
  skeleton,
}: PagedListProps<T, P>) {
  const first = useAsync(useCallback(() => fetchPage(0), [fetchPage]));
  const [more, setMore] = useState<P[]>([]);
  const [loading, setLoading] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  if (first.status === "loading") return skeleton ?? <RowsSkeleton label="목록을 불러오는 중" />;
  if (first.status === "error") return <LoadError message={errorMessage(first.error)} onRetry={first.reload} />;

  const pages = [first.data, ...more];
  const last = pages[pages.length - 1];
  // 불러오는 사이 순서가 바뀌면 같은 것이 두 페이지에 올 수 있어서 한 번만 보여 줘요
  const items = [...new Map(pages.flatMap((page) => page.content).map((item) => [getKey(item), item])).values()];

  const loadMore = async () => {
    setLoading(true);
    setMoreError(null);
    try {
      const next = await fetchPage(last.page + 1);
      setMore((prev) => [...prev, next]);
    } catch (error) {
      setMoreError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {header?.(first.data)}
      {items.length === 0
        ? empty
        : (renderList?.(items) ?? <ul className={listClassName}>{items.map((item) => renderItem?.(item))}</ul>)}
      {moreError && (
        <p role="alert" className="text-center text-[15px] font-semibold text-accent-strong">
          {moreError}
        </p>
      )}
      {last.hasNext && (
        <Button variant="quiet" onClick={loadMore} loading={loading} className="mt-2 self-center">
          {loading ? "불러오는 중" : "더 보기"}
          {!loading && <ChevronDownIcon className="size-[18px]" />}
        </Button>
      )}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 py-4">
      <p className="text-[15px] text-ink-sub">{message}</p>
      <Button variant="paper" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}
