import { useId, type InputHTMLAttributes, type ReactNode } from "react";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  /** 입력칸 아래 왼쪽 안내 문구 */
  hint?: string;
  /** 입력칸 아래 오른쪽 (글자 수 등) */
  counter?: string;
  error?: string | null;
  /** 입력칸 오른쪽 끝에 붙는 버튼 등 */
  trailing?: ReactNode;
};

/** 유리 효과 입력칸 (디자인: 세부 화면 · 웹 / 이메일 가입) */
export function TextField({ label, hint, counter, error, trailing, className = "", ...inputProps }: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <label htmlFor={id} className="text-[13px] font-bold text-ink">
        {label}
      </label>
      <div
        className={`glass flex h-12 items-center gap-2 rounded-[14px] px-4 focus-within:outline-2 focus-within:outline-accent/50 ${
          error ? "outline-2 outline-accent-strong/60" : ""
        }`}
      >
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-sub"
          {...inputProps}
        />
        {trailing}
      </div>
      {(message || counter) && (
        <div className="flex justify-between gap-2 text-[13px]">
          <p id={messageId} className={error ? "text-accent-strong" : "text-ink-sub"} role={error ? "alert" : undefined}>
            {message}
          </p>
          {counter && <p className="shrink-0 text-ink-sub">{counter}</p>}
        </div>
      )}
    </div>
  );
}
