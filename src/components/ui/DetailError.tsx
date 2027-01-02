import Link from "next/link";
import { ApiError } from "@/lib/api/client";

type DetailErrorProps = {
  error: unknown;
  /** 없는 대상일 때 서버가 주는 코드 */
  notFoundCode: string;
  notFoundTitle: string;
  failedTitle: string;
};

/** 상세 화면을 열지 못했을 때 */
export function DetailError({ error, notFoundCode, notFoundTitle, failedTitle }: DetailErrorProps) {
  const notFound = error instanceof ApiError && error.code === notFoundCode;
  return (
    <section className="flex min-h-80 flex-col items-center justify-center text-center">
      <p className="text-[22px] font-bold">{notFound ? notFoundTitle : failedTitle}</p>
      <p className="mt-3 text-[15px] text-ink-sub">{notFound ? "주소가 맞는지 확인해 주세요." : "잠시 후 다시 시도해 주세요."}</p>
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-btn bg-accent px-6 text-[15px] font-bold text-white">
        홈으로
      </Link>
    </section>
  );
}
