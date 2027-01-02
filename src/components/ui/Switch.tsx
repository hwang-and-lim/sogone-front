type SwitchProps = {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

/** 켜고 끄는 줄. 진짜 input이라 줄 어디를 눌러도, 키보드로도 바뀌어요 */
export function Switch({ label, description, checked, disabled = false, onChange }: SwitchProps) {
  return (
    <label className={`flex min-h-16 items-center justify-between gap-4 py-2 ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span className="block text-[15px] font-medium">{label}</span>
        {description && <span className="block text-[13px] text-ink-sub">{description}</span>}
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-ink/25 transition-colors peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-[3px] after:left-[3px] after:size-[22px] after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}
