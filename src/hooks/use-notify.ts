import { useMemo } from "react";
import { App as AntdApp } from "antd";

export function useNotify() {
  const { message } = AntdApp.useApp();

  return useMemo(
    () => ({
      success: (text: string) => void message.success(text),
      error: (text: string) => void message.error(text),
      warning: (text: string) => void message.warning(text),
      info: (text: string) => void message.info(text),
    }),
    [message],
  );
}
