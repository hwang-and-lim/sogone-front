type ChipsProps<T> = {
  label: string;
  options: readonly { value: T; label: string; note?: number }[];
  value: T;
  onChange: (value: T) => void;
};

/** 하나만 고르는 칩 묶음 */
export function Chips<T extends string | number | boolean | null>({ label, options, value, onChange }: ChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`h-12 min-w-12 rounded-btn px-4 text-[15px] font-semibold whitespace-nowrap transition ${active ? "bg-ink text-white" : "glass text-ink hover:bg-white/70"}`}
          >
            {option.label}
            {option.note !== undefined && <span className={`ml-2 font-normal ${active ? "text-white/70" : "text-ink-sub"}`}>{option.note}</span>}
          </button>
        );
      })}
    </div>
  );
}
