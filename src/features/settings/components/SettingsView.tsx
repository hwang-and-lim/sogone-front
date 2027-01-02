"use client";

import Link from "next/link";
import { useState } from "react";
import { SkeletonBox, SkeletonGroup } from "@/components/ui/Skeleton";
import { Spinner } from "@/components/ui/Spinner";
import { LoadError } from "@/features/explore/components/PagedList";
import { useAsync } from "@/hooks/useAsync";
import { type Account, getAccount } from "../api";
import { leave } from "../leave";
import { PasswordModal } from "./PasswordModal";
import { PushSection } from "./PushSection";
import { ROW_CLASS, SettingsSection } from "./SettingsSection";
import { WithdrawModal } from "./WithdrawModal";

/** 설정 (디자인: w-25-settings, m-25-settings) */
export function SettingsView() {
  const account = useAsync(getAccount);
  return (
    <div className="mx-auto flex w-full max-w-[640px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link href="/me" prefetch={false} className="flex h-12 min-w-12 items-center self-start text-[15px] text-ink-sub hover:text-ink">
          ← 마이
        </Link>
        <h1 className="text-[22px] font-extrabold tracking-tight sm:text-5xl sm:leading-tight">설정</h1>
      </div>
      {account.status === "loading" && (
        <SkeletonGroup label="설정을 불러오는 중" className="flex flex-col gap-4">
          {Array.from({ length: 6 }, (_, index) => (
            <SkeletonBox key={index} className="h-12 rounded-btn" />
          ))}
        </SkeletonGroup>
      )}
      {account.status === "error" && <LoadError message="설정을 불러오지 못했어요." onRetry={account.reload} />}
      {account.status === "success" && (
        <>
          <AccountSection account={account.data} />
          <PushSection initial={account.data.pushSettings} />
        </>
      )}
      <LeaveSection nickname={account.data?.nickname} />
    </div>
  );
}

function AccountSection({ account }: { account: Account }) {
  const [changing, setChanging] = useState(false);
  return (
    <>
      <SettingsSection id="account" title="계정">
        <InfoRow label="닉네임" value={account.nickname} />
        <InfoRow label="이메일" value={account.email ?? "등록된 이메일이 없어요"} />
        <button type="button" onClick={() => setChanging(true)} className={`${ROW_CLASS} hover:underline`}>
          비밀번호 변경
          <Arrow />
        </button>
        <Link href="/me/blocks" prefetch={false} className={`${ROW_CLASS} hover:underline`}>
          차단 목록
          <Arrow />
        </Link>
      </SettingsSection>
      <PasswordModal open={changing} onClose={() => setChanging(false)} />
    </>
  );
}

/** 로그아웃과 탈퇴. 로그아웃은 내 정보를 불러오지 못해도 할 수 있어요 */
function LeaveSection({ nickname }: { nickname?: string }) {
  const [leaving, setLeaving] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  return (
    <>
      <div className="flex flex-col gap-0.5 divide-y divide-line border-t border-line">
        <button
          type="button"
          disabled={leaving}
          aria-busy={leaving || undefined}
          onClick={() => {
            setLeaving(true);
            leave();
          }}
          className={`${ROW_CLASS} hover:underline`}
        >
          로그아웃
          {leaving && <Spinner className="size-4" />}
        </button>
        {nickname && (
          <button type="button" onClick={() => setWithdrawing(true)} className={`${ROW_CLASS} text-accent-strong hover:underline`}>
            회원 탈퇴
          </button>
        )}
      </div>
      {nickname && <WithdrawModal open={withdrawing} nickname={nickname} onClose={() => setWithdrawing(false)} />}
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={ROW_CLASS}>
      <span className="shrink-0">{label}</span>
      <span className="min-w-0 truncate text-[13px] text-ink-sub">{value}</span>
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="text-ink-sub">
      →
    </span>
  );
}
