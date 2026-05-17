export function getTenantFromHostname(hostname = window.location.hostname) {
  const parts = hostname.split(".");

  if (hostname === "localhost") {
    return null;
  }

  if (parts.length >= 3) {
    return parts[0];
  }

  if (hostname.endsWith(".localhost")) {
    return parts[0];
  }

  return null;
}
