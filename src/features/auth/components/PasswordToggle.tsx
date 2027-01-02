import { EyeIcon } from "@/components/ui/icons";

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "비밀번호 숨기기" : "비밀번호 보기"}
      aria-pressed={shown}
      className="-mr-4 grid size-12 shrink-0 place-items-center rounded-full text-ink-sub hover:text-ink"
    >
      <EyeIcon off={shown} className="size-[18px]" />
    </button>
  );
}
