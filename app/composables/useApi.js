// Thin wrapper over $fetch that targets the Express API and attaches:
//  - Authorization: Bearer <jwt>
//  - x-csrf-token (double-submit cookie value) on mutating requests
//  - credentials so the CSRF cookie travels with the request
// A 401 clears the session and bounces the user to the login page.
function readCookie(name) {
  if (!import.meta.client) return null;
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]+)"));
  return m ? decodeURIComponent(m[1]) : null;
}

export const useApi = () => {
  const config = useRuntimeConfig();
  const auth = useAuth();

  const client = $fetch.create({
    baseURL: config.public.apiBase,
    credentials: "include",
    onRequest({ options }) {
      const headers = new Headers(options.headers || {});
      if (auth.state.value.token) {
        headers.set("Authorization", `Bearer ${auth.state.value.token}`);
      }
      // Prefer the token stored in state (works cross-origin where the cookie
      // belongs to the API origin); fall back to the cookie for same-origin.
      const csrf = auth.state.value.csrf || readCookie("csrf_token");
      if (csrf) headers.set("x-csrf-token", csrf);
      options.headers = headers;
    },
    onResponseError({ response }) {
      if (response?.status === 401 && import.meta.client) {
        auth.clear();
        if (!window.location.pathname.toLowerCase().includes("/login")) {
          navigateTo("/Login");
        }
      }
    },
  });

  return client;
};
