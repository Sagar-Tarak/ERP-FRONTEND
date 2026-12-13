export function resourceCapabilities(permissions: Record<string, string>, noDelete = false) {
  return {
    create: Boolean(permissions.create),
    update: Boolean(permissions.update),
    delete: Boolean(permissions.delete) && !noDelete,
  };
}

export function editableFields<T extends { createOnly?: boolean; updateable?: boolean }>(
  fields: T[],
): T[] {
  return fields.filter((field) => !field.createOnly && field.updateable !== false);
}
