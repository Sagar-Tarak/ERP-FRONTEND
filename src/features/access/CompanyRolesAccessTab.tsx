import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Lock,
  RefreshCw,
  Save,
  Search,
  Shield,
} from "lucide-react";
import { LoadingState } from "@/components/common";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useNotify } from "@/hooks";
import { cn } from "@/lib/utils";
import { getApiErrorMessage } from "@/services/api";
import {
  getCurrentCompanyAccess,
  saveCurrentCompanyRoles,
  saveCurrentMemberAccess,
  type CompanyAccess,
} from "./access.api";

type CatalogPerm = CompanyAccess["catalog"]["permissions"][number];
const ACTION_ORDER = ["read", "lookup", "create", "update", "delete", "approve", "manage"];

function sortActions(actions: string[]) {
  return [...actions].sort((a, b) => {
    const ia = ACTION_ORDER.indexOf(a);
    const ib = ACTION_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

function formatEntityLabel(entity: string) {
  return entity
    .replaceAll(":", " / ")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function buildModuleMatrices(permissions: CatalogPerm[], search: string, moduleFilter: string) {
  const q = search.trim().toLowerCase();
  const filtered = permissions.filter((p) => {
    if (moduleFilter !== "all" && p.module !== moduleFilter) return false;
    if (!q) return true;
    return (
      p.key.toLowerCase().includes(q) ||
      p.label.toLowerCase().includes(q) ||
      p.entity.toLowerCase().includes(q)
    );
  });

  const byModule = new Map<string, CatalogPerm[]>();
  for (const perm of filtered) {
    byModule.set(perm.module, [...(byModule.get(perm.module) ?? []), perm]);
  }

  return Array.from(byModule, ([moduleKey, perms]) => {
    const actions = sortActions([...new Set(perms.map((p) => p.action))]);
    const entityMap = new Map<string, Map<string, CatalogPerm>>();
    for (const perm of perms) {
      if (!entityMap.has(perm.entity)) entityMap.set(perm.entity, new Map());
      entityMap.get(perm.entity)!.set(perm.action, perm);
    }
    return {
      moduleKey,
      perms,
      actions,
      entities: Array.from(entityMap, ([entity, actionMap]) => ({ entity, actionMap })),
    };
  });
}

export function CompanyRolesAccessTab() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["current-company-access"],
    queryFn: getCurrentCompanyAccess,
  });

  if (query.isPending) return <LoadingState label="Loading roles & permissions..." />;

  if (query.error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Could not load roles & permissions</AlertTitle>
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
    <CompanyAccessEditor
      key={query.data.revision}
      data={query.data}
      onSaved={async (updated) => {
        client.setQueryData(["current-company-access"], updated);
        await client.invalidateQueries({ queryKey: ["auth", "session"] });
      }}
      onReload={() => void query.refetch()}
    />
  );
}

function CompanyAccessEditor({
  data,
  onSaved,
  onReload,
}: {
  data: CompanyAccess;
  onSaved: (data: CompanyAccess) => Promise<void>;
  onReload: () => void;
}) {
  const notify = useNotify();
  const [roles, setRoles] = useState(data.roles);
  const [memberId, setMemberId] = useState(data.members[0]?.id ?? "");
  const [members, setMembers] = useState(data.members);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const enabledModules = useMemo(
    () =>
      data.catalog.modules.filter(
        (m) =>
          !m.key.includes(".") &&
          (data.enabledModules.includes(m.key) ||
            data.enabledModules.some((key) => key.startsWith(`${m.key}.`))),
      ),
    [data.catalog.modules, data.enabledModules],
  );
  const availablePermissions = useMemo(
    () =>
      data.catalog.permissions.filter(
        (p) =>
          data.enabledModules.includes(p.entitlement) ||
          (!data.granularEntitlements && data.enabledModules.includes(p.module)),
      ),
    [data.catalog.permissions, data.enabledModules, data.granularEntitlements],
  );

  const member = members.find((m) => m.id === memberId);
  const savedMember = data.members.find((m) => m.id === memberId);

  const togglePermission = (roleKey: string, key: string, checked: boolean) => {
    setRoles((current) =>
      current.map((role) => {
        if (role.role !== roleKey) return role;
        const keys = new Set(role.permissions);
        if (checked) {
          keys.add(key);
          for (const dep of availablePermissions.find((p) => p.key === key)?.dependencies ?? []) {
            keys.add(dep);
          }
        } else {
          keys.delete(key);
          for (const perm of availablePermissions) {
            if (perm.dependencies.some((dep) => !keys.has(dep))) keys.delete(perm.key);
          }
        }
        return { ...role, permissions: [...keys] };
      }),
    );
  };

  const changeMember = (changes: Partial<CompanyAccess["members"][number]>) =>
    setMembers((current) => current.map((m) => (m.id === memberId ? { ...m, ...changes } : m)));

  const save = async (operation: () => Promise<CompanyAccess>, successMsg: string) => {
    setPending(true);
    setError("");
    try {
      await onSaved(await operation());
      notify.success(successMsg);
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
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <RoleMatrixCard
        revision={data.revision}
        modules={enabledModules}
        permissions={availablePermissions}
        roles={roles}
        pending={pending}
        onTogglePermission={togglePermission}
        onSave={() =>
          void save(
            () => saveCurrentCompanyRoles({ revision: data.revision, roles }),
            "Role permissions saved",
          )
        }
      />

      <MemberMatrixCard
        modules={enabledModules}
        permissions={availablePermissions}
        members={members}
        memberId={memberId}
        member={member}
        savedMember={savedMember}
        roles={roles}
        pending={pending}
        onSelectMember={setMemberId}
        onChangeMember={changeMember}
        onSave={() =>
          member &&
          void save(
            () => saveCurrentMemberAccess(member, data.revision),
            `Saved access for ${member.name}`,
          )
        }
      />
    </div>
  );
}

function RoleMatrixCard({
  revision,
  modules,
  permissions,
  roles,
  pending,
  onTogglePermission,
  onSave,
}: {
  revision: number;
  modules: CompanyAccess["catalog"]["modules"];
  permissions: CatalogPerm[];
  roles: CompanyAccess["roles"];
  pending: boolean;
  onTogglePermission: (roleKey: string, key: string, checked: boolean) => void;
  onSave: () => void;
}) {
  const [activeRoleKey, setActiveRoleKey] = useState(roles[0]?.role ?? "");
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});

  const activeRole = roles.find((r) => r.role === activeRoleKey) ?? roles[0];
  const matrices = useMemo(
    () => buildModuleMatrices(permissions, search, moduleFilter),
    [permissions, search, moduleFilter],
  );
  const moduleLabels = useMemo(() => new Map(modules.map((m) => [m.key, m.label])), [modules]);
  const isExpanded = (modKey: string) =>
    openModules[modKey] ??
    (Boolean(search.trim()) || modKey === "procurement" || modKey === "masters");

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b pb-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4 text-primary" />
            Role Permissions Matrix
          </CardTitle>
          <CardDescription>
            Configure permissions for modules assigned to your company. Revision #{revision}
          </CardDescription>
        </div>
        <Button size="sm" disabled={pending} onClick={onSave}>
          <Save className="h-3.5 w-3.5" />
          Save Role Permissions
        </Button>
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <div className="flex flex-wrap items-center gap-1.5 border-b pb-3">
          {roles.map((role) => {
            const selected = role.role === activeRole?.role;
            return (
              <Button
                key={role.role}
                type="button"
                size="sm"
                variant={selected ? "default" : "outline"}
                className="h-8 capitalize"
                onClick={() => setActiveRoleKey(role.role)}
              >
                <span>{role.role.replaceAll("_", " ")}</span>
                <Badge
                  variant={selected ? "secondary" : "outline"}
                  className="ml-1.5 px-1.5 text-[10px]"
                >
                  {role.permissions.length}
                </Badge>
              </Button>
            );
          })}
        </div>

        <FilterToolbar
          modules={modules}
          moduleFilter={moduleFilter}
          onModuleFilterChange={setModuleFilter}
          search={search}
          onSearchChange={setSearch}
          summary={`${activeRole?.permissions.length ?? 0} / ${permissions.length} permissions enabled`}
        />

        {activeRole ? (
          <div className="space-y-2.5">
            {matrices.map((mod) => {
              const expanded = isExpanded(mod.moduleKey);
              const enabledCount = mod.perms.filter((p) =>
                activeRole.permissions.includes(p.key),
              ).length;
              return (
                <div key={mod.moduleKey} className="overflow-hidden rounded-lg border">
                  <button
                    type="button"
                    className="flex w-full items-center justify-between bg-muted/35 px-3.5 py-2.5 text-left text-sm font-medium hover:bg-muted/55"
                    onClick={() =>
                      setOpenModules((prev) => ({ ...prev, [mod.moduleKey]: !expanded }))
                    }
                  >
                    <div className="flex items-center gap-2">
                      {expanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span>{moduleLabels.get(mod.moduleKey) ?? mod.moduleKey}</span>
                      <Badge variant="secondary" className="text-[11px]">
                        {enabledCount} / {mod.perms.length} enabled
                      </Badge>
                    </div>
                  </button>

                  {expanded ? (
                    <div className="overflow-x-auto border-t">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="border-b bg-muted/20 text-xs text-muted-foreground">
                            <th className="min-w-44 px-3.5 py-2 text-left font-medium">Entity</th>
                            {mod.actions.map((action) => (
                              <th
                                key={action}
                                className="px-3 py-2 text-center font-medium capitalize"
                              >
                                {action}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {mod.entities.map(({ entity, actionMap }) => (
                            <tr key={entity} className="border-t hover:bg-muted/15">
                              <td className="px-3.5 py-2 font-medium">
                                {formatEntityLabel(entity)}
                              </td>
                              {mod.actions.map((action) => {
                                const perm = actionMap.get(action);
                                if (!perm) {
                                  return (
                                    <td
                                      key={action}
                                      className="px-3 py-2 text-center text-muted-foreground"
                                    >
                                      —
                                    </td>
                                  );
                                }
                                return (
                                  <td key={action} className="px-3 py-2 text-center">
                                    <div className="flex justify-center">
                                      <Checkbox
                                        disabled={pending}
                                        aria-label={`${activeRole.role}: ${perm.label}`}
                                        checked={activeRole.permissions.includes(perm.key)}
                                        onCheckedChange={(checked) =>
                                          onTogglePermission(
                                            activeRole.role,
                                            perm.key,
                                            checked === true,
                                          )
                                        }
                                      />
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function MemberMatrixCard({
  modules,
  permissions,
  members,
  memberId,
  member,
  savedMember,
  roles,
  pending,
  onSelectMember,
  onChangeMember,
  onSave,
}: {
  modules: CompanyAccess["catalog"]["modules"];
  permissions: CatalogPerm[];
  members: CompanyAccess["members"];
  memberId: string;
  member?: CompanyAccess["members"][number];
  savedMember?: CompanyAccess["members"][number];
  roles: CompanyAccess["roles"];
  pending: boolean;
  onSelectMember: (id: string) => void;
  onChangeMember: (changes: Partial<CompanyAccess["members"][number]>) => void;
  onSave: () => void;
}) {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({});

  const matrices = useMemo(
    () => buildModuleMatrices(permissions, search, moduleFilter),
    [permissions, search, moduleFilter],
  );
  const moduleLabels = useMemo(() => new Map(modules.map((m) => [m.key, m.label])), [modules]);
  const isExpanded = (modKey: string) =>
    openModules[modKey] ?? (Boolean(search.trim()) || modKey === "procurement");

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b pb-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock className="h-4 w-4 text-primary" />
            User Permission & Effective Preview
          </CardTitle>
          <CardDescription>
            Assign user role, active status, and explicit permission denials.
          </CardDescription>
        </div>
        {member ? (
          <Button size="sm" disabled={pending} onClick={onSave}>
            <Save className="h-3.5 w-3.5" />
            Save Member Access
          </Button>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <div className="grid gap-4 rounded-lg border bg-muted/20 p-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs text-muted-foreground">Member</Label>
            <Select value={memberId} onValueChange={onSelectMember} disabled={pending}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Choose a company member" />
              </SelectTrigger>
              <SelectContent>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {member ? (
            <>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Assigned Role</Label>
                <Select
                  value={member.role}
                  disabled={pending}
                  onValueChange={(val) => onChangeMember({ role: val })}
                >
                  <SelectTrigger className="bg-background capitalize">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((role) => (
                      <SelectItem key={role.role} value={role.role} className="capitalize">
                        {role.role.replaceAll("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-5 pt-5">
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={member.isActive}
                    disabled={pending}
                    onCheckedChange={(checked) => onChangeMember({ isActive: checked })}
                  />
                  <span>Active</span>
                </label>
              </div>
            </>
          ) : null}
        </div>

        {member ? (
          <>
            <FilterToolbar
              modules={modules}
              moduleFilter={moduleFilter}
              onModuleFilterChange={setModuleFilter}
              search={search}
              onSearchChange={setSearch}
              summary={`${savedMember?.permissions.length ?? 0} effective · ${member.directDenials.length} denied`}
            />

            <div className="space-y-2.5">
              {matrices.map((mod) => {
                const expanded = isExpanded(mod.moduleKey);
                const roleCount = mod.perms.filter((p) =>
                  savedMember?.permissions.includes(p.key),
                ).length;
                return (
                  <div key={mod.moduleKey} className="overflow-hidden rounded-lg border">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between bg-muted/35 px-3.5 py-2.5 text-left text-sm font-medium hover:bg-muted/55"
                      onClick={() =>
                        setOpenModules((prev) => ({ ...prev, [mod.moduleKey]: !expanded }))
                      }
                    >
                      <div className="flex items-center gap-2">
                        {expanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span>{moduleLabels.get(mod.moduleKey) ?? mod.moduleKey}</span>
                        <Badge variant="secondary" className="text-[11px]">
                          {roleCount} effective
                        </Badge>
                      </div>
                    </button>

                    {expanded ? (
                      <div className="overflow-x-auto border-t">
                        <table className="w-full border-collapse text-sm">
                          <thead>
                            <tr className="border-b bg-muted/20 text-xs text-muted-foreground">
                              <th className="min-w-44 px-3.5 py-2 text-left font-medium">Entity</th>
                              {mod.actions.map((action) => (
                                <th
                                  key={action}
                                  className="px-3 py-2 text-center font-medium capitalize"
                                >
                                  {action}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {mod.entities.map(({ entity, actionMap }) => (
                              <tr key={entity} className="border-t hover:bg-muted/15">
                                <td className="px-3.5 py-2 font-medium">
                                  {formatEntityLabel(entity)}
                                </td>
                                {mod.actions.map((action) => {
                                  const perm = actionMap.get(action);
                                  if (!perm) {
                                    return (
                                      <td
                                        key={action}
                                        className="px-3 py-2 text-center text-muted-foreground"
                                      >
                                        —
                                      </td>
                                    );
                                  }
                                  const isDenied = member.directDenials.includes(perm.key);
                                  const fromRole = savedMember?.permissions.includes(perm.key);
                                  return (
                                    <td key={action} className="px-3 py-2 text-center">
                                      <button
                                        type="button"
                                        disabled={pending}
                                        onClick={() =>
                                          onChangeMember({
                                            directDenials: isDenied
                                              ? member.directDenials.filter((k) => k !== perm.key)
                                              : [...member.directDenials, perm.key],
                                          })
                                        }
                                        className={cn(
                                          "inline-flex h-6 min-w-8 items-center justify-center rounded border px-1.5 text-[11px] font-medium transition-colors",
                                          isDenied
                                            ? "border-rose-300 bg-rose-500/10 text-rose-700"
                                            : fromRole
                                              ? "border-sky-300 bg-sky-500/10 text-sky-700"
                                              : "border-border text-muted-foreground hover:bg-muted",
                                        )}
                                      >
                                        {isDenied ? "Deny" : fromRole ? "✓ R" : "·"}
                                      </button>
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span>
                <span className="font-semibold text-sky-700">✓ R</span> = From role
              </span>
              <span>
                <span className="font-semibold text-rose-700">Deny</span> = Explicit denial
              </span>
              <span>— = Not applicable</span>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

function FilterToolbar({
  modules,
  moduleFilter,
  onModuleFilterChange,
  search,
  onSearchChange,
  summary,
}: {
  modules: CompanyAccess["catalog"]["modules"];
  moduleFilter: string;
  onModuleFilterChange: (val: string) => void;
  search: string;
  onSearchChange: (val: string) => void;
  summary: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={moduleFilter} onValueChange={onModuleFilterChange}>
          <SelectTrigger className="h-8 w-44 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All modules</SelectItem>
            {modules.map((m) => (
              <SelectItem key={m.key} value={m.key}>
                {m.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search permissions..."
            className="h-8 w-56 pl-8 text-xs"
          />
        </div>
      </div>

      <span className="text-xs font-medium text-muted-foreground">{summary}</span>
    </div>
  );
}
