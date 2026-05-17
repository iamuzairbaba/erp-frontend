export function hasPermission(permissions, resource, action) {
  return permissions.some(
    (permission) =>
      permission.resource === resource && permission.actions.includes(action),
  );
}

export function parsePermission(permissionKey) {
  if (!permissionKey) {
    return { resource: null, action: null };
  }

  const [resource, action] = permissionKey.split(".");
  return { resource, action };
}
