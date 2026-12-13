export function createQueryKeys<const TScope extends string>(scope: TScope) {
  const root = [scope] as const;

  return {
    all: root,
    list: () => [...root, "list"] as const,
    detail: (id: string) => [...root, "detail", id] as const,
  };
}
