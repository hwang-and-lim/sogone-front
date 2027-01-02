type SelectMenuProps<T> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** 정렬이나 조건을 고르는 글자 목록. 상자 없이 글자만 보여요 */
export function SelectMenu<T extends string | number | boolean | null>({ label, options, value, onChange }: SelectMenuProps<T>) {
  return (
    <select
      aria-label={label}
      value={String(value)}
      onChange={(event) => {
        const next = options.find((option) => String(option.value) === event.target.value);
        if (next) onChange(next.value);
      }}
      className="-ml-1 h-12 cursor-pointer bg-transparent text-[15px] text-ink-sub hover:text-ink"
    >
      {options.map((option) => (
        <option key={String(option.value)} value={String(option.value)}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
