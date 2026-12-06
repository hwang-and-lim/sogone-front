import { EyeIcon } from "@/components/ui/icons";

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "비밀번호 숨기기" : "비밀번호 보기"}
      aria-pressed={shown}
      className="-mr-1 grid size-8 shrink-0 place-items-center rounded-full text-muted hover:text-ink"
    >
      <EyeIcon off={shown} className="size-[18px]" />
    </button>
  );
}
