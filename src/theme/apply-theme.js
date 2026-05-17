const defaultTheme = {
  primaryColor: "#005f73",
  secondaryColor: "#ee9b00",
  borderRadius: "12px",
};

export function applyTenantTheme(theme = defaultTheme) {
  const mergedTheme = { ...defaultTheme, ...theme };
  const root = document.documentElement;

  root.style.setProperty("--primary", mergedTheme.primaryColor);
  root.style.setProperty("--secondary", mergedTheme.secondaryColor);
  root.style.setProperty("--radius", mergedTheme.borderRadius);
}
