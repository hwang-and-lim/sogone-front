import type { Metadata } from "next";
import { LoginBackdrop } from "@/components/layout/GlassBackdrop";
import { CoverArt } from "@/features/auth/components/CoverArt";
import { LoginView } from "@/features/auth/components/LoginView";

export const metadata: Metadata = {
  title: "로그인",
};

export default function LoginPage() {
  return (
    <>
      <LoginBackdrop />
      <LoginView cover={<CoverArt />} />
    </>
  );
}
