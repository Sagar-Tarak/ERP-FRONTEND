import { ProFormSelect } from "@ant-design/pro-components";
import type { ComponentProps } from "react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { buildFieldRules, type CommonFieldValidation } from "../field-validation";

type BaseProFormSelectProps = ComponentProps<typeof ProFormSelect>;
export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}
export interface SelectFieldProps
  extends Omit<BaseProFormSelectProps, "rules" | "label">, CommonFieldValidation {
  label?: string;
  loading?: boolean;
  fetchOptions?: (search: string) => Promise<SelectOption[]>;
  cacheKey?: string;
  searchDebounceMs?: number;
}
export function SelectField({
  label,
  required,
  requiredMessage,
  zodSchema,
  rules = [],
  loading,
  showSearch = true,
  allowClear = true,
  fetchOptions,
  cacheKey,
  searchDebounceMs = 300,
  options,
  fieldProps,
  ...props
}: SelectFieldProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, searchDebounceMs);
  const isAsync = Boolean(fetchOptions);
  const asyncQuery = useQuery({
    queryKey: [
      "async-select",
      cacheKey ?? String(props.name ?? label ?? "select"),
      debouncedSearch,
    ],
    queryFn: () => fetchOptions!(debouncedSearch),
    enabled: isAsync,
  });
  return (
    <ProFormSelect
      label={label}
      rules={buildFieldRules({ label, required, requiredMessage, zodSchema, rules })}
      showSearch={showSearch}
      allowClear={allowClear}
      options={isAsync ? (asyncQuery.data ?? []) : options}
      fieldProps={{
        loading: Boolean(loading || (isAsync && asyncQuery.isFetching)),
        optionFilterProp: "label",
        ...(isAsync ? { filterOption: false, onSearch: (value: string) => setSearch(value) } : {}),
        ...fieldProps,
      }}
      {...props}
    />
  );
}
