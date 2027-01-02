import { Spinner } from "@/components/ui/Spinner";

/** 소셜 로그인을 마무리하는 동안 */
export function LoginProgress() {
  return (
    <div role="status" className="flex min-h-80 flex-col items-center justify-center gap-4">
      <Spinner />
      <p className="text-[15px] text-ink-sub">로그인하는 중이에요</p>
    </div>
  );
}
