/** 돌아가는 로딩 표시. 색은 className의 글자색을 따라가요 */
export function Spinner({ className = "size-6 text-accent" }: { className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current/25 border-t-current ${className}`} />;
}
