import { useState } from "react";
import { useSearchParams } from "react-router";

export function useUrlTab({
  keys,
  value,
  defaultValue,
  urlParam,
  onValueChange,
}: {
  keys: string[];
  value?: string;
  defaultValue?: string;
  urlParam?: string;
  onValueChange?: (key: string) => void;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlValue = urlParam ? searchParams.get(urlParam) : null;
  const validUrlValue = urlValue && keys.includes(urlValue) ? urlValue : null;
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? validUrlValue ?? keys[0] ?? "",
  );
  const activeValue = value ?? validUrlValue ?? internalValue;
  const resolvedValue = keys.includes(activeValue) ? activeValue : (keys[0] ?? "");
  const handleValueChange = (nextKey: string) => {
    setInternalValue(nextKey);
    if (urlParam) {
      const next = new URLSearchParams(searchParams);
      next.set(urlParam, nextKey);
      setSearchParams(next, { replace: true });
    }
    onValueChange?.(nextKey);
  };
  return { resolvedValue, handleValueChange };
}
