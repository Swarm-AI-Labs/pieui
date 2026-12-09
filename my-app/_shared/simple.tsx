"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PieTelegramRoot, PieQueryOptions } from "@piedata/pieui";

import { usePathname, useSearchParams } from "next/navigation";
import LoadingScreen from "@/components/LoadingScreen";
import { ErrorToast } from "@/components/ErrorToast";
import piecache from "@/app/piecache.json";
import "@/piecomponents/registry";

const pieQueryOptions: PieQueryOptions = {
  staleTime: 0, // всегда stale — рефетчит при каждом mount (бэк мог измениться через WS-события)
  gcTime: 60 * 1000, // кэш живёт 1 минуту — если вернулся быстрее, покажет кэш пока грузит
  refetchOnMount: "always" as const, // рефетчит при каждом mount, даже если данные есть в кэше
  refetchOnWindowFocus: "always" as const, // рефетчит при возврате фокуса
  refetchOnReconnect: "always" as const, // рефетчит при восстановлении сети
};

export default function PiePage({
  fallback,
}: { fallback?: React.ReactNode } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString(); // ?a=1&b=2
  const [showVpnError, setShowVpnError] = useState(false);

  const handleError = () => {
    if (showVpnError) {
    }
    setShowVpnError(true);
    setTimeout(() => setShowVpnError(false), 2000);
  };

  useEffect(() => {
    const backButton = window.Telegram?.WebApp?.BackButton;
    if (!backButton) return;

    const slashCount = (pathname.match(/\//g) || []).length;
    const historyState = window.history.state as { idx?: number } | null;
    const hasHistory =
      typeof historyState?.idx === "number"
        ? historyState.idx > 0
        : window.history.length > 1;
    const showBack = slashCount > 1 && hasHistory;

    const handleBack = () => router.back();

    if (showBack) {
      backButton.onClick(handleBack);
      backButton.show();
    } else {
      backButton.offClick(handleBack);
      backButton.hide();
    }

    return () => {
      backButton.offClick(handleBack);
      backButton.hide();
    };
  }, [router, pathname]);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    webApp?.expand();
    webApp?.disableVerticalSwipes();
  }, []);

  const Root = PieTelegramRoot;

  return (
    <>
      <ErrorToast
        visible={showVpnError}
        message="Проблемы с подключением. Проверьте VPN."
      />
      <Root
        location={{
          pathname: pathname,
          search: search,
        }}
        config={{
          apiServer: process.env.PIE_API_SERVER!,
          centrifugeServer: process.env.PIE_CENTRIFUGE_SERVER!,
          enableRenderingLog: true,
          pageProcessor: "telegram",
        }}
        onNavigate={(url) => router.push(url)}
        fallback={<LoadingScreen />}
        piecache={piecache as any}
        queryOptions={pieQueryOptions}
        onError={handleError}
      />
    </>
  );
}
