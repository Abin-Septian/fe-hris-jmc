// Route guard: unauthenticated users may only reach the auth pages; everything
// else requires a session. Authenticated users are pushed off the login page.
const PUBLIC_PREFIXES = ["/login", "/register"];

function isPublic(path) {
  const p = path.toLowerCase();
  return PUBLIC_PREFIXES.some((pre) => p === pre || p.startsWith(pre + "/"));
}

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuth();
  // Ensure storage is read on the very first client navigation.
  if (import.meta.client && !auth.state.value.token) auth.loadFromStorage();

  const authed = !!auth.state.value.token;

  if (!authed && !isPublic(to.path)) {
    return navigateTo("/Login");
  }
  if (authed && isPublic(to.path)) {
    return navigateTo("/");
  }
});
