import { useLayoutEffect, type PropsWithChildren } from "react";
import { theme } from "antd";

/** Keep shared application surfaces and Ant Design components on the same palette. */
export function ThemeTokens({ children }: PropsWithChildren) {
  const { token } = theme.useToken();

  useLayoutEffect(() => {
    const values: Record<string, string> = {
      "--background": token.colorBgLayout,
      "--foreground": token.colorText,
      "--card": token.colorBgContainer,
      "--card-foreground": token.colorText,
      "--popover": token.colorBgElevated,
      "--popover-foreground": token.colorText,
      "--primary": token.colorPrimary,
      "--primary-foreground": token.colorTextLightSolid,
      "--secondary": token.colorFillSecondary,
      "--secondary-foreground": token.colorText,
      "--muted": token.colorFillAlter,
      "--muted-foreground": token.colorTextSecondary,
      "--accent": token.colorPrimaryBg,
      "--accent-foreground": token.colorPrimaryText,
      "--destructive": token.colorError,
      "--border": token.colorBorderSecondary,
      "--input": token.colorBorder,
      "--ring": token.colorPrimary,
      "--sidebar": token.colorBgContainer,
      "--sidebar-foreground": token.colorText,
      "--sidebar-primary": token.colorPrimary,
      "--sidebar-primary-foreground": token.colorTextLightSolid,
      "--sidebar-accent": token.colorPrimaryBg,
      "--sidebar-accent-foreground": token.colorPrimaryText,
      "--sidebar-border": token.colorBorderSecondary,
      "--sidebar-ring": token.colorPrimary,
    };
    const root = document.documentElement;
    for (const [name, value] of Object.entries(values)) root.style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(values)) root.style.removeProperty(name);
    };
  }, [token]);

  return children;
}
