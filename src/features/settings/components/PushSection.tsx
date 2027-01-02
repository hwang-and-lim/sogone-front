"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { type PushSettings, updatePushSettings } from "../api";
import { SettingsSection } from "./SettingsSection";

export function PushSection({ initial }: { initial: PushSettings }) {
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (patch: Partial<PushSettings>) => {
    // 4개를 한꺼번에 보내서, 저장이 끝나기 전에 또 바꾸면 순서가 섞일 수 있어요
    if (saving) return;
    const previous = settings;
    const next = { ...settings, ...patch };
    setSettings(next);
    setSaving(true);
    setError(null);
    try {
      await updatePushSettings(next);
    } catch {
      setSettings(previous);
      setError("알림 설정을 저장하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsSection id="push" title="앱 푸시 알림" description="휴대폰 앱으로 보내는 알림이에요. 꺼도 알림 목록에는 그대로 쌓여요.">
      <Switch
        label="푸시 알림 받기"
        checked={settings.enabled}
        onChange={(enabled) => change({ enabled })}
      />
      <Switch label="좋아요" description="내 글, 댓글, 리뷰에 달린 좋아요" checked={settings.like} disabled={!settings.enabled} onChange={(like) => change({ like })} />
      <Switch label="댓글" description="내 글과 댓글에 달린 댓글" checked={settings.comment} disabled={!settings.enabled} onChange={(comment) => change({ comment })} />
      <Switch label="팔로우" description="나를 새로 팔로우한 사람" checked={settings.follow} disabled={!settings.enabled} onChange={(follow) => change({ follow })} />
      {error && (
        <p role="alert" className="py-4 text-[15px] font-semibold text-accent-strong">
          {error}
        </p>
      )}
    </SettingsSection>
  );
}
