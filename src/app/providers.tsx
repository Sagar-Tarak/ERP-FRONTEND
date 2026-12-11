import { useEffect, type PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { App as AntdApp, ConfigProvider, theme as antdTheme } from "antd";
import enUS from "antd/locale/en_US";
import { ConfirmProvider } from "@/components/common";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClient } from "@/config/query-client";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { useAppStore } from "@/stores";

export function AppProviders({ children }: PropsWithChildren) {
  const appTheme = useAppStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", appTheme === "dark");
  }, [appTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider
        locale={enUS}
        theme={{
          algorithm: appTheme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: "#4f46e5",
            borderRadius: 6,
            fontFamily: "var(--font-sans, inherit)",
          },
        }}
      >
        <AntdApp>
          <TooltipProvider>
            <ConfirmProvider>
              <AuthProvider>{children}</AuthProvider>
            </ConfirmProvider>
          </TooltipProvider>
        </AntdApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
