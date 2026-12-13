import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/services/api";
import { getAccess, saveAccess, saveMemberAccess, type CompanyAccess } from "./access.api";

export function CompanyAccessTab({ companyId }: { companyId: string }) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["company-access", companyId],
    queryFn: () => getAccess(companyId),
  });
  if (query.isPending) return <p role="status">Loading company access…</p>;
  if (query.error)
    return (
      <p role="alert">
        {getApiErrorMessage(query.error)}{" "}
        <Button onClick={() => void query.refetch()}>Retry</Button>
      </p>
    );
  return (
    <AccessEditor
      key={`${companyId}:${query.data.revision}`}
      data={query.data}
      companyId={companyId}
      onSaved={async (data) => {
        client.setQueryData(["company-access", companyId], data);
        await client.invalidateQueries({ queryKey: ["companies"] });
        await client.invalidateQueries({ queryKey: ["auth", "session"] });
      }}
      onReload={() => void query.refetch()}
    />
  );
}
function AccessEditor({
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
  const [modules, setModules] = useState(data.enabledModules);
  const [roles, setRoles] = useState(data.roles);
  const [memberId, setMemberId] = useState(data.members[0]?.id ?? "");
  const [members, setMembers] = useState(data.members);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const member = members.find((m) => m.id === memberId);
  const savedMember = data.members.find((m) => m.id === memberId);
  const togglePermission = (roleKey: string, key: string, checked: boolean) =>
    setRoles((current) =>
      current.map((role) => {
        if (role.role !== roleKey) return role;
        const keys = new Set(role.permissions);
        if (checked) {
          keys.add(key);
          for (const dependency of data.catalog.permissions.find((p) => p.key === key)
            ?.dependencies ?? [])
            keys.add(dependency);
        } else {
          keys.delete(key);
          for (const permission of data.catalog.permissions)
            if (permission.dependencies.some((dep) => !keys.has(dep))) keys.delete(permission.key);
        }
        return { ...role, permissions: [...keys] };
      }),
    );
  const save = async (operation: () => Promise<CompanyAccess>) => {
    setPending(true);
    setError("");
    try {
      await onSaved(await operation());
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setPending(false);
    }
  };
  const changeMember = (changes: Partial<CompanyAccess["members"][number]>) =>
    setMembers((current) => current.map((m) => (m.id === memberId ? { ...m, ...changes } : m)));
  return (
    <div className="space-y-6">
      {error && (
        <p role="alert">
          {error} <Button onClick={onReload}>Reload access</Button>
        </p>
      )}
      <fieldset disabled={pending} className="space-y-3">
        <legend className="font-semibold">Module access</legend>
        <p className="text-sm">
          No selected modules means no company actions. Billing and rollout flags are separate.
        </p>
        {data.catalog.modules.map((module) => (
          <label key={module.key} className="mr-5 inline-flex gap-2">
            <input
              type="checkbox"
              checked={modules.includes(module.key)}
              onChange={(e) =>
                setModules(
                  e.target.checked
                    ? [...modules, module.key]
                    : modules.filter((key) => key !== module.key),
                )
              }
            />
            {module.label}
          </label>
        ))}
        <h3 className="font-semibold">Role permissions</h3>
        <div className="overflow-auto max-h-[32rem] border rounded">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="p-2 text-left">Permission / dependencies</th>
                {roles.map((role) => (
                  <th key={role.role} className="p-2">
                    {role.role.replaceAll("_", " ")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.catalog.permissions.map((permission) => (
                <tr key={permission.key} className="border-t">
                  <td className="p-2">
                    {permission.label}
                    <small className="block text-muted-foreground">
                      {permission.dependencies.join(", ")}
                      {!modules.includes(permission.module) && " · Module unavailable"}
                    </small>
                  </td>
                  {roles.map((role) => (
                    <td key={role.role} className="text-center">
                      <input
                        type="checkbox"
                        aria-label={`${role.role}: ${permission.label}`}
                        checked={role.permissions.includes(permission.key)}
                        onChange={(e) =>
                          togglePermission(role.role, permission.key, e.target.checked)
                        }
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button
          onClick={() =>
            void save(() =>
              saveAccess(companyId, { revision: data.revision, enabledModules: modules, roles }),
            )
          }
        >
          Save modules and roles
        </Button>
      </fieldset>
      <fieldset disabled={pending} className="space-y-3">
        <legend className="font-semibold">Member access and effective preview</legend>
        <label>
          Member{" "}
          <select
            className="border p-2"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
          >
            <option value="">Select member</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </label>
        {member && (
          <>
            <div className="flex flex-wrap gap-4 items-center">
              <label>
                Role{" "}
                <select
                  value={member.role}
                  onChange={(e) => changeMember({ role: e.target.value })}
                >
                  {roles.map((role) => (
                    <option key={role.role}>{role.role}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={member.isActive}
                  onChange={(e) => changeMember({ isActive: e.target.checked })}
                />{" "}
                Active
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={member.isPrimary}
                  onChange={(e) => changeMember({ isPrimary: e.target.checked })}
                />{" "}
                Primary company
              </label>
              <Button
                onClick={() => void save(() => saveMemberAccess(companyId, member, data.revision))}
              >
                Save member access
              </Button>
            </div>
            <p className="text-sm">
              Preview reflects saved policy. Explicit denials override inherited grants and block
              dependent actions.
            </p>
            <div className="max-h-80 overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left">Permission</th>
                    <th>Saved access</th>
                    <th>Explicit deny</th>
                  </tr>
                </thead>
                <tbody>
                  {data.catalog.permissions.map((p) => (
                    <tr key={p.key} className="border-t">
                      <td className="p-2">{p.label}</td>
                      <td className="text-center">
                        {savedMember?.permissions.includes(p.key)
                          ? "Granted (role)"
                          : savedMember?.directDenials.includes(p.key)
                            ? "Denied"
                            : savedMember?.inherited.includes(p.key)
                              ? "Inherited, unavailable"
                              : "Not granted"}
                      </td>
                      <td className="text-center">
                        <input
                          aria-label={`Deny ${p.label}`}
                          type="checkbox"
                          checked={member.directDenials.includes(p.key)}
                          onChange={(e) =>
                            changeMember({
                              directDenials: e.target.checked
                                ? [...member.directDenials, p.key]
                                : member.directDenials.filter((key) => key !== p.key),
                            })
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </fieldset>
      <section>
        <h3 className="font-semibold">Access audit history (latest 100)</h3>
        {!data.audit.length && <p>No access changes recorded.</p>}
        {data.audit.map((event) => (
          <details key={event.id} className="border-b py-2">
            <summary>
              {new Date(event.createdAt).toLocaleString()} · Actor {event.userId}
            </summary>
            <pre className="overflow-auto text-xs">
              {JSON.stringify({ before: event.oldValues, after: event.newValues }, null, 2)}
            </pre>
          </details>
        ))}
      </section>
    </div>
  );
}
