import { Button } from "./Button";

type EditBarProps = { saving: boolean; error: string | null; onCancel: () => void; onSave: () => void };

/** 목록이 길어도 보이게 아래에 떠 있는 취소·저장 버튼. 모바일은 하단 메뉴 위에 둬요 */
export function EditBar({ saving, error, onCancel, onSave }: EditBarProps) {
  return (
    <div className="sticky bottom-28 flex flex-col items-end gap-2 self-end sm:bottom-6">
      {/* 버튼에 가리지 않게 버튼 위에 함께 띄워요 */}
      {error && (
        <p role="alert" className="glass-bar card-20 [--card-p:16px] px-4 py-2 text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <div className="glass-bar flex gap-2 rounded-full p-2 [--inner-radius:999px]">
        <Button variant="glass" onClick={onCancel} disabled={saving}>
          취소
        </Button>
        <Button onClick={onSave} loading={saving}>
          저장
        </Button>
      </div>
    </div>
  );
}
