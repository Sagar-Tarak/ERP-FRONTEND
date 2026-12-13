import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  History,
  RefreshCw,
  Save,
  RotateCcw,
  Workflow,
} from "lucide-react";
import { LoadingState } from "@/components/common";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNotify } from "@/hooks";
import { formatDate } from "@/lib/format";
import { getApiErrorMessage } from "@/services/api";
import { getAccess, saveCompanyModules, type CompanyAccess } from "./access.api";
import { workflowPolicyIssues } from "./workflow-policy";
import { EntitlementTree } from "./EntitlementTree";

export function CompanyAccessTab({ companyId }: { companyId: string }) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["company-access", companyId],
    queryFn: () => getAccess(companyId),
  });

  if (query.isPending) return <LoadingState label="Loading company module entitlements..." />;

  if (query.error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Could not load company modules</AlertTitle>
        <AlertDescription className="flex items-center justify-between gap-3">
          <span>{getApiErrorMessage(query.error)}</span>
          <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <ModuleEntitlementEditor
      key={`${companyId}:${query.data.revision}`}
      data={query.data}
      companyId={companyId}
      onSaved={async (updated) => {
        client.setQueryData(["company-access", companyId], updated);
        await client.invalidateQueries({ queryKey: ["companies"] });
        await client.invalidateQueries({ queryKey: ["auth", "session"] });
      }}
      onReload={() => void query.refetch()}
    />
  );
}

function ModuleEntitlementEditor({
  data,
  companyId,
  onSaved,
  onReload,
}: {
  data: CompanyAccess;
  companyId: string;
  onSaved: (data: CompanyAccess) => Promise<void>;
  onReload: () => void;
}) {
  const notify = useNotify();
  const initialModules = () =>
    data.granularEntitlements
      ? data.enabledModules
      : data.catalog.modules
          .filter(
            (module) =>
              data.enabledModules.includes(module.key) ||
              (module.key.includes(".") && data.enabledModules.includes(module.key.split(".")[0])),
          )
          .map((module) => module.key);
  const [modules, setModules] = useState(initialModules);
  const [policy, setPolicy] = useState(data.workflowPolicy);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const policyIssues = workflowPolicyIssues(policy, modules);
  const dirty =
    [...modules].sort().join("|") !== [...initialModules()].sort().join("|") ||
    JSON.stringify(policy) !== JSON.stringify(data.workflowPolicy);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const toggleModule = (key: string, checked: boolean) =>
    setModules((prev) =>
      checked
        ? [...new Set([...prev, key, ...(key.includes(".") ? [key.split(".")[0]] : [])])]
        : prev.filter((item) => item !== key && !item.startsWith(`${key}.`)),
    );

  const handleSave = async () => {
    setPending(true);
    setError("");
    try {
      const updated = await saveCompanyModules(companyId, {
        revision: data.revision,
        enabledModules: modules,
        workflowPolicy: policy,
      });
      await onSaved(updated);
      notify.success("Company module entitlements saved");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-5">
      {error ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Update failed</AlertTitle>
          <AlertDescription className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={onReload}>
              Reload policy
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b bg-muted/20 px-4 py-4 sm:px-5">
          <div className="flex gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Workflow className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Company access & workflow</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Choose a starting flow, then expand modules to configure access and process rules.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            Revision {data.revision}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
          <span className="mr-2 text-xs font-semibold text-foreground">Quick setup</span>
          {Object.entries(data.workflowPresets).map(([key, preset]) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() => {
                setModules([
                  ...new Set([
                    ...preset.enabledModules,
                    ...preset.enabledModules
                      .filter((item) => item.includes("."))
                      .map((item) => item.split(".")[0]),
                  ]),
                ]);
                setPolicy(preset.workflowPolicy);
              }}
            >
              {key.replaceAll("_", " ")}
            </Button>
          ))}
          <span className="text-xs text-muted-foreground">
            Presets replace your current selections.
          </span>
        </div>
      </div>

      {policyIssues.length ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>Review workflow rules</AlertTitle>
          <AlertDescription>
            {policyIssues.map((issue) => (
              <div key={issue}>{issue}</div>
            ))}
          </AlertDescription>
        </Alert>
      ) : null}
      {policy.prSanctionRequired ? (
        <Alert>
          <AlertCircle className="size-4" />
          <AlertTitle>Sanction is not available yet</AlertTitle>
          <AlertDescription>
            Purchase request submission is blocked while sanction is required. Other future process
            rules will be enforced when their workflows are implemented.
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
        <div>
          <h2 className="text-sm font-semibold">Modules & process flow</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Expand a module to manage its sub-modules and rules.
          </p>
        </div>
        <span className="text-xs text-muted-foreground">
          {modules.filter((key) => key.includes(".")).length} sub-modules enabled
        </span>
      </div>
      <EntitlementTree
        catalog={data.catalog.modules}
        modules={modules}
        policy={policy}
        pending={pending}
        onToggle={toggleModule}
        onPolicyChange={setPolicy}
      />
      <div className="sticky bottom-2 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card/95 px-4 py-3 shadow-md backdrop-blur">
        <div aria-live="polite">
          <p className="text-sm font-medium">{dirty ? "Unsaved changes" : "All changes saved"}</p>
          <p className="text-xs text-muted-foreground">
            {policyIssues.length
              ? `Resolve ${policyIssues.length} workflow issue(s) to save.`
              : "Role and user access is managed by company admins."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={!dirty || pending}
            onClick={() => {
              setModules(initialModules());
              setPolicy(data.workflowPolicy);
            }}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!dirty || pending || policyIssues.length > 0}
            onClick={() => void handleSave()}
          >
            <Save className="size-3.5" />
            {pending ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4 text-primary" />
            Access Audit History
          </CardTitle>
          <CardDescription>Latest 100 module and access policy changes.</CardDescription>
        </CardHeader>
        <CardContent>
          {!data.audit.length ? (
            <div className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-xs text-muted-foreground">
              <CheckCircle2 className="h-4 w-4" />
              <span>No access changes recorded yet.</span>
            </div>
          ) : (
            <div className="divide-y rounded-lg border">
              {data.audit.map((event) => (
                <details key={event.id} className="group px-3.5 py-2.5 text-sm">
                  <summary className="flex cursor-pointer items-center justify-between gap-2 font-medium">
                    <span>{formatDate(event.createdAt)}</span>
                    <span className="text-xs text-muted-foreground">Actor: {event.userId}</span>
                  </summary>
                  <pre className="mt-2 overflow-auto rounded bg-muted/50 p-2.5 text-xs">
                    {JSON.stringify({ before: event.oldValues, after: event.newValues }, null, 2)}
                  </pre>
                </details>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
