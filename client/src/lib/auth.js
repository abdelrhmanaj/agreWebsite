const ADMIN_ONLY_PATHS = ["/dashboard"];

export function getPostLoginPath(role, from) {
  if (role === "admin") return from || "/dashboard";
  if (from && !ADMIN_ONLY_PATHS.includes(from)) return from;
  return "/consultations";
}

export function isAdminOnlyPath(path) {
  return ADMIN_ONLY_PATHS.includes(path);
}
