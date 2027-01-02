type TabsProps<T> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** 밑줄 탭 하나의 모양. 링크로 된 탭도 같이 써요 */
export const tabClass = (active: boolean) =>
  `flex h-12 min-w-12 items-center justify-center border-b-2 text-[15px] font-semibold whitespace-nowrap ${
    active ? "border-accent text-ink" : "border-transparent text-ink-sub hover:text-ink"
  }`;

/** 보는 목록을 바꾸는 밑줄 탭 */
export function Tabs<T extends string>({ label, options, value, onChange }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-6">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={tabClass(option.value === value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
