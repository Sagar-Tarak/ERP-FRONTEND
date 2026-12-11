import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { ProForm, ProFormDependency, type ProFormInstance } from "@ant-design/pro-components";
import { AlertCircle, type LucideIcon } from "lucide-react";
import type { ZodObject, ZodRawShape, ZodType } from "zod";
import {
  AppDrawer,
  AppModal,
  AppTabs,
  type AppDrawerSide,
  type AppDrawerSize,
  type AppModalSize,
  type AppTabItem,
} from "@/components/common";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNotify, usePermission } from "@/hooks";
import { getApiErrorMessage } from "@/services/api";
import type { FieldAccess, Permission } from "@/types";
import {
  AmountField,
  CodeField,
  DateField,
  DateRangeField,
  PercentField,
  QuantityField,
  SelectField,
  SwitchField,
  TextAreaField,
  TextField,
  type AmountFieldProps,
  type CodeFieldProps,
  type DateFieldProps,
  type DateRangeFieldProps,
  type PercentFieldProps,
  type QuantityFieldProps,
  type SelectFieldProps,
  type SwitchFieldProps,
  type TextAreaFieldProps,
  type TextFieldProps,
} from "./FormFields";

interface BaseFieldMeta<TValues extends Record<string, unknown>> {
  name: Extract<keyof TValues, string>;
  colSpan?: number;
  permission?: string;
  dependsOn?: Array<Extract<keyof TValues, string>>;
  when?: (values: Partial<TValues>) => boolean;
}

export type FieldConfig<TValues extends Record<string, unknown> = Record<string, unknown>> =
  | (BaseFieldMeta<TValues> & { type: "text" } & Omit<TextFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "code" } & Omit<CodeFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "amount" } & Omit<AmountFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "quantity" } & Omit<QuantityFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "percent" } & Omit<PercentFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "date" } & Omit<DateFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "dateRange" } & Omit<DateRangeFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "select" } & Omit<SelectFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "textarea" } & Omit<TextAreaFieldProps, "name">)
  | (BaseFieldMeta<TValues> & { type: "switch" } & Omit<SwitchFieldProps, "name">)
  | (BaseFieldMeta<TValues> & {
      type: "custom";
      render: (values: Partial<TValues>) => ReactNode;
    });

export interface FormTabConfig<TValues extends Record<string, unknown> = Record<string, unknown>> {
  key: string;
  label: ReactNode;
  icon?: LucideIcon;
  badge?: string | number;
  permission?: Permission;
  hidden?: boolean;
  fields?: FieldConfig<TValues>[];
  /** Optional custom content inside the tab (e.g. editable line-items table, attachments). */
  content?: ReactNode;
}

export interface BaseFormProps<TValues extends Record<string, unknown> = Record<string, unknown>> {
  mode?: "modal" | "drawer" | "page";
  title?: ReactNode;
  description?: ReactNode;
  headerExtra?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modalSize?: AppModalSize;
  drawerSize?: AppDrawerSize;
  drawerSide?: AppDrawerSide;
  fields?: FieldConfig<TValues>[];
  tabs?: FormTabConfig<TValues>[];
  defaultTab?: string;
  schema?: ZodObject<ZodRawShape>;
  initialValues?: Partial<TValues> | null;
  onSubmit: (values: TValues) => Promise<unknown>;
  onCancel?: () => void;
  formRef?: RefObject<ProFormInstance<TValues> | undefined>;
  successMessage?: string;
  submitText?: string;
  cancelText?: string;
  children?: ReactNode;
}

function stripMeta<T extends Record<string, unknown>>(field: T) {
  const copy = { ...field };
  delete copy.type;
  delete copy.colSpan;
  delete copy.permission;
  delete copy.dependsOn;
  delete copy.when;
  return copy;
}

function normalizeFormValue(val: unknown): unknown {
  if (typeof val === "string") {
    const trimmed = val.trim();
    return trimmed.length === 0 ? undefined : trimmed;
  }
  if (Array.isArray(val)) {
    return val.map(normalizeFormValue);
  }
  if (val !== null && typeof val === "object" && !(val instanceof Date)) {
    return normalizeFormValues(val as Record<string, unknown>);
  }
  return val;
}

function normalizeFormValues<T extends Record<string, unknown>>(values: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    result[key] = normalizeFormValue(value);
  }
  return result as T;
}

const FIELD_COMPONENTS: Record<
  Exclude<FieldConfig["type"], "custom">,
  React.ComponentType<Record<string, unknown>>
> = {
  text: TextField as React.ComponentType<Record<string, unknown>>,
  code: CodeField as React.ComponentType<Record<string, unknown>>,
  amount: AmountField as React.ComponentType<Record<string, unknown>>,
  quantity: QuantityField as React.ComponentType<Record<string, unknown>>,
  percent: PercentField as React.ComponentType<Record<string, unknown>>,
  date: DateField as React.ComponentType<Record<string, unknown>>,
  dateRange: DateRangeField as React.ComponentType<Record<string, unknown>>,
  select: SelectField as React.ComponentType<Record<string, unknown>>,
  textarea: TextAreaField as React.ComponentType<Record<string, unknown>>,
  switch: SwitchField as React.ComponentType<Record<string, unknown>>,
};

function renderFieldNode<TValues extends Record<string, unknown>>(
  field: FieldConfig<TValues>,
  schemaShape: ZodRawShape | undefined,
  readonlyOverride: boolean,
  depValues: Partial<TValues>,
): ReactNode {
  if (field.type === "custom") {
    return (
      <div key={field.name} className="w-full">
        {field.render(depValues)}
      </div>
    );
  }

  const colProps = { span: field.colSpan ?? 24 };
  const fieldSchema =
    "zodSchema" in field && field.zodSchema
      ? field.zodSchema
      : (schemaShape?.[field.name] as ZodType<unknown> | undefined);
  const common = {
    name: field.name,
    colProps,
    readonly: ("readonly" in field ? field.readonly : false) || readonlyOverride,
    zodSchema: fieldSchema,
  };
  const rest = stripMeta(field as Record<string, unknown>);
  const FieldComponent = FIELD_COMPONENTS[field.type];

  return <FieldComponent key={field.name} {...rest} {...common} />;
}

function renderFieldList<TValues extends Record<string, unknown>>(
  fields: FieldConfig<TValues>[],
  schemaShape: ZodRawShape | undefined,
  getFieldAccess: (fieldKey: string) => FieldAccess,
): ReactNode {
  return fields.map((field) => {
    const access = field.permission ? getFieldAccess(field.permission) : "edit";
    if (access === "hidden") return null;
    const readonlyOverride = access === "readonly";

    if (field.dependsOn && field.dependsOn.length > 0) {
      return (
        <ProFormDependency key={field.name} name={field.dependsOn}>
          {(depValues) => {
            const typedDeps = depValues as Partial<TValues>;
            if (field.when && !field.when(typedDeps)) {
              return null;
            }
            return renderFieldNode(field, schemaShape, readonlyOverride, typedDeps);
          }}
        </ProFormDependency>
      );
    }

    return renderFieldNode(field, schemaShape, readonlyOverride, {});
  });
}

export function BaseForm<TValues extends Record<string, unknown> = Record<string, unknown>>({
  mode = "page",
  title,
  description,
  headerExtra,
  open = false,
  onOpenChange,
  modalSize = "md",
  drawerSize = "md",
  drawerSide = "right",
  fields,
  tabs,
  defaultTab,
  schema,
  initialValues,
  onSubmit,
  onCancel,
  formRef: externalFormRef,
  successMessage,
  submitText = "Save",
  cancelText = "Cancel",
  children,
}: BaseFormProps<TValues>) {
  const notify = useNotify();
  const { getFieldAccess } = usePermission();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const internalFormRef = useRef<ProFormInstance<TValues> | undefined>(undefined);
  const activeFormRef = externalFormRef ?? internalFormRef;
  const schemaShape = schema?.shape;

  useEffect(() => {
    if (mode !== "page" && !open) return;
    const instance = activeFormRef.current;
    if (!instance) return;
    instance.resetFields();
    if (initialValues) {
      instance.setFieldsValue(initialValues);
    }
  }, [mode, open, initialValues, activeFormRef]);

  const handleClose = () => {
    setErrorMsg(null);
    onOpenChange?.(false);
    onCancel?.();
  };

  useEffect(() => {
    const isActive = mode === "page" || open;
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!submitting) {
          activeFormRef.current?.submit();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeFormRef, mode, open, submitting]);

  const handleFinish = async (values: TValues) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const normalized = normalizeFormValues(values);
      const payload = schema ? (schema.parse(normalized) as TValues) : normalized;
      await onSubmit(payload);
      if (successMessage) {
        notify.success(successMessage);
      }
      if (mode !== "page") {
        onOpenChange?.(false);
      }
      return true;
    } catch (error) {
      setErrorMsg(getApiErrorMessage(error));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const tabItems = useMemo<AppTabItem[] | undefined>(() => {
    if (!tabs?.length) return undefined;
    return tabs.map((tab) => ({
      key: tab.key,
      label: tab.label,
      icon: tab.icon,
      badge: tab.badge,
      permission: tab.permission,
      hidden: tab.hidden,
      content: (
        <div className="space-y-4 pt-2">
          {tab.fields?.length ? (
            <div className="ant-row flex flex-wrap" style={{ marginInline: -8 }}>
              {renderFieldList(tab.fields, schemaShape, getFieldAccess)}
            </div>
          ) : null}
          {tab.content}
        </div>
      ),
    }));
  }, [getFieldAccess, schemaShape, tabs]);

  const formContent = (
    <ProForm<TValues>
      formRef={activeFormRef}
      grid
      rowProps={{ gutter: [16, 0] }}
      layout="vertical"
      initialValues={initialValues ?? undefined}
      onFinish={handleFinish}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !(e.target instanceof HTMLTextAreaElement)) {
          e.preventDefault();
        }
      }}
      submitter={{
        render: () => (
          <div className="mt-2 flex items-center justify-end gap-2 border-t border-border/60 pt-4">
            {mode !== "page" || onCancel ? (
              <Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
                {cancelText}
              </Button>
            ) : null}
            <Button
              type="button"
              loading={submitting}
              onClick={() => activeFormRef.current?.submit()}
            >
              {submitText}
            </Button>
          </div>
        ),
      }}
    >
      {errorMsg ? (
        <div className="mb-4 w-full">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        </div>
      ) : null}

      {fields?.length ? renderFieldList(fields, schemaShape, getFieldAccess) : null}

      {tabItems ? (
        <div className="w-full">
          <AppTabs variant="line" keepMounted defaultValue={defaultTab} items={tabItems} />
        </div>
      ) : null}

      {children}
    </ProForm>
  );

  if (mode === "modal") {
    return (
      <AppModal
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setErrorMsg(null);
          onOpenChange?.(nextOpen);
        }}
        title={title}
        description={description}
        size={modalSize}
      >
        {formContent}
      </AppModal>
    );
  }

  if (mode === "drawer") {
    return (
      <AppDrawer
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setErrorMsg(null);
          onOpenChange?.(nextOpen);
        }}
        title={title}
        description={description}
        size={drawerSize}
        side={drawerSide}
      >
        {formContent}
      </AppDrawer>
    );
  }

  return (
    <Card>
      {title || headerExtra ? (
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/70">
          <div>
            {title ? <CardTitle className="text-base">{title}</CardTitle> : null}
            {description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {headerExtra}
        </CardHeader>
      ) : null}
      <CardContent className="pt-6">{formContent}</CardContent>
    </Card>
  );
}
