"use client";

import Form from "next/form";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { SearchField } from "@/components/ui/SearchField";

/** 헤더의 검색창. 탐색 화면에는 본문에 검색창이 있어서 자리만 남기고 숨겨요 */
export function HeaderSearch() {
  return (
    <Suspense fallback={<SearchForm />}>
      <CurrentSearch />
    </Suspense>
  );
}

function CurrentSearch() {
  return <SearchForm hidden={usePathname() === "/explore"} />;
}

function SearchForm({ hidden = false }: { hidden?: boolean }) {
  return (
    <Form role="search" action="/search" prefetch={false} className={`ml-auto hidden w-full max-w-[260px] md:block ${hidden ? "invisible" : ""}`}>
      <SearchField label="곡, 앨범, 아티스트 검색" name="q" />
    </Form>
  );
}
