"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CheckIcon, MoreIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/Modal";
import { useMyId } from "@/features/me/useMyId";
import { blockUser, report, reportErrorMessage } from "../api";
import { hideReported, setBlockedLocally } from "../hidden";
import { type ReportReason, type ReportTarget, TARGET_LABELS } from "../types";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "SPAM", label: "스팸·도배" },
  { value: "ABUSE", label: "욕설·괴롭힘" },
  { value: "HATE", label: "혐오 표현" },
  { value: "PROMO", label: "홍보·광고" },
  { value: "ETC", label: "기타" },
];
const MAX_DETAIL = 500;
const BLOCK_HINT = "이 사람의 글·댓글·리뷰가 보이지 않고, 알림도 오지 않아요. 서로의 팔로우가 끊기고, 상대에게는 알리지 않아요.";

type Step = "menu" | "report" | "reported" | "block" | "blocked";

const TITLES: Record<Step, string> = {
  menu: "더보기",
  report: "신고하기",
  reported: "신고가 접수됐어요",
  block: "차단하기",
  blocked: "차단했어요",
};

type MoreMenuProps = {
  target: ReportTarget;
  /** 이미 차단한 사용자면 차단 항목을 빼요 */
  isBlocked?: boolean;
  /** 차단하고 창을 닫은 뒤에 불러요 */
  onBlocked?: () => void;
};

/** 신고·차단 메뉴. 내가 쓴 것에는 안 보여요 (디자인: dw-01-report, dm-02-report-done) */
export function MoreMenu({ target, isBlocked = false, onBlocked }: MoreMenuProps) {
  const myId = useMyId();
  const [step, setStep] = useState<Step | null>(null);
  const [done, setDone] = useState({ reported: false, blocked: false });
  const { user } = target;
  if (myId === null || myId === user.userId) return null;

  // 바로 숨기면 이 창도 함께 사라져서, 창을 닫을 때 숨겨요
  const close = () => {
    setStep(null);
    setDone({ reported: false, blocked: false });
    if (done.reported) hideReported(target);
    if (done.blocked) {
      setBlockedLocally(user.userId, true);
      onBlocked?.();
    }
  };

  const handleBlocked = () => {
    setDone((prev) => ({ ...prev, blocked: true }));
    setStep("blocked");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setStep("menu")}
        aria-label={`${user.nickname}님의 ${TARGET_LABELS[target.type]} 더보기`}
        aria-haspopup="dialog"
        className="-my-2 -mr-2 grid size-12 shrink-0 place-items-center rounded-full text-ink-sub hover:bg-ink/5 hover:text-ink"
      >
        <MoreIcon className="size-5" />
      </button>
      <Modal open={step !== null} title={TITLES[step ?? "menu"]} onClose={close}>
        {step === "menu" && (
          <ul className="flex flex-col gap-2">
            <li>
              <MenuButton label="신고하기" onClick={() => setStep("report")} />
            </li>
            {!isBlocked && (
              <li>
                <MenuButton label={`${user.nickname}님 차단하기`} onClick={() => setStep("block")} />
              </li>
            )}
          </ul>
        )}
        {step === "report" && (
          <ReportForm
            target={target}
            onCancel={close}
            onDone={() => {
              setDone((prev) => ({ ...prev, reported: true }));
              setStep("reported");
            }}
          />
        )}
        {step === "reported" && (
          <>
            <p className="text-[13px] text-ink-sub">
              검토 결과는 알림으로 알려 드릴게요.
              {target.type !== "USER" && " 신고한 내용은 내 화면에서 숨길게요."}
            </p>
            {!isBlocked && (
              <div className="flex flex-col gap-2">
                <MenuButton label={`${user.nickname}님 차단하기`} onClick={() => setStep("block")} />
                <p className="text-[13px] text-ink-sub">{BLOCK_HINT}</p>
              </div>
            )}
            <Button onClick={close}>확인</Button>
          </>
        )}
        {step === "block" && <BlockConfirm target={target} onCancel={close} onDone={handleBlocked} />}
        {step === "blocked" && (
          <>
            <p className="text-[13px] text-ink-sub">{user.nickname}님의 글·댓글·리뷰를 숨길게요. 설정의 차단 목록에서 언제든 해제할 수 있어요.</p>
            <Button onClick={close}>확인</Button>
          </>
        )}
      </Modal>
    </>
  );
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="glass min-h-12 w-full rounded-btn px-4 py-2 text-left text-[15px] font-semibold break-words hover:bg-white/70">
      {label}
    </button>
  );
}

type StepProps = { target: ReportTarget; onCancel: () => void; onDone: () => void };

function ReportForm({ target, onCancel, onDone }: StepProps) {
  const id = useId();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [detail, setDetail] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const needsDetail = reason === "ETC";
  const canSend = reason !== null && (!needsDetail || detail.trim() !== "");

  const send = async () => {
    if (!reason) return;
    setSaving(true);
    setError(null);
    try {
      await report(target, reason, detail.trim());
      onDone();
    } catch (cause) {
      setError(reportErrorMessage(cause));
      setSaving(false);
    }
  };

  return (
    <>
      <p className="glass line-clamp-3 rounded-2xl p-4 text-[15px] font-semibold break-words">
        {target.user.nickname}님의 {TARGET_LABELS[target.type]}
        {target.preview && `: ${target.preview}`}
      </p>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-bold">신고하는 이유</legend>
        {REASONS.map(({ value, label }) => (
          <label
            key={value}
            className="glass flex h-12 cursor-pointer items-center justify-between rounded-btn px-4 text-[15px] font-semibold has-checked:outline-2 has-checked:outline-accent has-focus-visible:outline-2 has-focus-visible:outline-accent/50"
          >
            {label}
            <input type="radio" name={id} value={value} checked={reason === value} onChange={() => setReason(value)} className="sr-only" />
            {reason === value && <CheckIcon className="size-4 text-accent" />}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-col gap-2">
        <label htmlFor={`${id}-detail`} className="text-[13px] font-bold">
          상세 내용 ({needsDetail ? "필수" : "선택"})
        </label>
        <textarea
          id={`${id}-detail`}
          value={detail}
          onChange={(event) => setDetail(event.target.value)}
          maxLength={MAX_DETAIL}
          rows={3}
          className="glass w-full resize-y rounded-2xl p-4 text-[15px] leading-relaxed outline-none focus:outline-2 focus:outline-accent/50"
        />
        <div className="flex justify-between gap-2 text-[13px] text-ink-sub">
          <p>신고한 사람은 상대에게 알리지 않아요.</p>
          <p className="shrink-0">
            {detail.length} / {MAX_DETAIL}
          </p>
        </div>
      </div>
      <Actions error={error} saving={saving} disabled={!canSend} label="신고하기" onCancel={onCancel} onConfirm={send} />
    </>
  );
}

function BlockConfirm({ target, onCancel, onDone }: StepProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const block = async () => {
    setSaving(true);
    setError(null);
    try {
      await blockUser(target.user.userId);
      onDone();
    } catch {
      setError("차단하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-2">
        <p className="text-[15px] font-semibold break-words">{target.user.nickname}님을 차단할까요?</p>
        <p className="text-[13px] text-ink-sub">{BLOCK_HINT}</p>
      </div>
      <Actions error={error} saving={saving} label="차단하기" onCancel={onCancel} onConfirm={block} />
    </>
  );
}

type ActionsProps = { error: string | null; saving: boolean; disabled?: boolean; label: string; onCancel: () => void; onConfirm: () => void };

function Actions({ error, saving, disabled, label, onCancel, onConfirm }: ActionsProps) {
  return (
    <>
      {error && (
        <p role="alert" className="text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="glass" onClick={onCancel} disabled={saving}>
          취소
        </Button>
        <Button onClick={onConfirm} disabled={disabled} loading={saving}>
          {label}
        </Button>
      </div>
    </>
  );
}
