import type { ReactNode } from "react";

type SettingsSectionProps = { id: string; title: string; description?: string; children: ReactNode };

export function SettingsSection({ id, title, description, children }: SettingsSectionProps) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-[13px] font-semibold text-ink-sub">
        {title}
      </h2>
      {description && <p className="text-[13px] text-ink-sub">{description}</p>}
      <div className="flex flex-col gap-0.5 divide-y divide-line">{children}</div>
    </section>
  );
}

/** 눌러서 여는 줄에 쓰는 모양 */
export const ROW_CLASS = "flex min-h-14 w-full items-center justify-between gap-4 py-2 text-left text-[15px] font-medium";
