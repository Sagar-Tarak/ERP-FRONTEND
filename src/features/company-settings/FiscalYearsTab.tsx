import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/services/api";
import { useCreateFiscalYear, useFiscalAction, useFiscalYearsQuery } from "./fiscal-years.api";
export function FiscalYearsTab() {
  const query = useFiscalYearsQuery();
  const create = useCreateFiscalYear();
  const action = useFiscalAction();
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  if (query.isLoading) return <Skeleton className="h-96 w-full rounded-xl" />;
  if (query.error)
    return (
      <Alert variant="destructive">
        <AlertTitle>Failed to load fiscal years</AlertTitle>
        <AlertDescription>{getApiErrorMessage(query.error)}</AlertDescription>
      </Alert>
    );
  const submit = async () => {
    await create.mutateAsync({ name, startDate, endDate, autoGenerateMonthlyPeriods: true });
    setName("");
    setStartDate("");
    setEndDate("");
  };
  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border p-4 md:grid-cols-4">
        <Input placeholder="Name" value={name} onChange={(event) => setName(event.target.value)} />
        <Input
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />
        <Input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
        <Button
          onClick={() => void submit()}
          loading={create.isPending}
          disabled={!name || !startDate || !endDate}
        >
          Create year
        </Button>
      </div>
      {create.error ? (
        <Alert variant="destructive">
          <AlertDescription>{getApiErrorMessage(create.error)}</AlertDescription>
        </Alert>
      ) : null}
      {action.error ? (
        <Alert variant="destructive">
          <AlertDescription>{getApiErrorMessage(action.error)}</AlertDescription>
        </Alert>
      ) : null}
      <div className="space-y-3">
        {(query.data ?? []).map((year) => (
          <div className="rounded-xl border p-4" key={year.id}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-medium">{year.name}</div>
                <div className="text-sm text-muted-foreground">
                  {year.startDate.slice(0, 10)} – {year.endDate.slice(0, 10)}
                  {year.isActive ? " · Active" : ""}
                  {year.isClosed ? " · Closed" : year.isLocked ? " · Locked" : ""}
                </div>
              </div>
              <div className="flex gap-2">
                {!year.isActive && !year.isClosed ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void action.mutateAsync({
                        path: `/accounting/fiscal-years/${year.id}/activate`,
                      })
                    }
                  >
                    Activate
                  </Button>
                ) : null}
                {!year.isLocked && !year.isClosed ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      void action.mutateAsync({ path: `/accounting/fiscal-years/${year.id}/lock` })
                    }
                  >
                    Lock
                  </Button>
                ) : null}
                {!year.isClosed ? (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      // Closing a fiscal year is irreversible.
                      // eslint-disable-next-line no-alert
                      if (window.confirm(`Close fiscal year ${year.name}? This cannot be undone.`))
                        action.mutate({ path: `/accounting/fiscal-years/${year.id}/close` });
                    }}
                  >
                    Close
                  </Button>
                ) : null}
              </div>
            </div>
            <div className="mt-3 grid gap-2 md:grid-cols-3">
              {year.financialPeriods?.map((period) => (
                <div className="rounded-lg bg-muted/40 p-2 text-sm" key={period.id}>
                  {period.name}: {period.isLocked ? "Locked" : "Open"}
                  <Button
                    className="ml-2"
                    size="xs"
                    variant="ghost"
                    onClick={() =>
                      void action.mutateAsync({
                        path: `/accounting/fiscal-years/${year.id}/periods/${period.id}/${period.isLocked ? "unlock" : "lock"}`,
                      })
                    }
                  >
                    {period.isLocked ? "Unlock" : "Lock"}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
