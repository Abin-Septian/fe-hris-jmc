// Central auth state: access token + current user (with permissions).
// Token is persisted in localStorage so a refresh keeps the session.
const STORAGE_KEY = "jmc_auth";

export const useAuth = () => {
  const state = useState("auth", () => ({
    token: null,
    user: null,
    rememberMe: false,
    csrf: null,
  }));

  const isAuthenticated = computed(() => !!state.value.token);

  const persist = () => {
    if (import.meta.client) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value));
    }
  };

  const loadFromStorage = () => {
    if (!import.meta.client) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) state.value = { ...state.value, ...JSON.parse(raw) };
    } catch {
      /* ignore corrupt storage */
    }
  };

  const setSession = ({ token, user, rememberMe }) => {
    state.value.token = token;
    state.value.user = user;
    if (rememberMe !== undefined) state.value.rememberMe = rememberMe;
    persist();
  };

  const setUser = (user) => {
    state.value.user = user;
    persist();
  };

  const setCsrf = (csrf) => {
    state.value.csrf = csrf;
    persist();
  };

  const clear = () => {
    state.value = { token: null, user: null, rememberMe: false, csrf: null };
    if (import.meta.client) localStorage.removeItem(STORAGE_KEY);
  };

  /** Permission helpers driven by the role's RBAC matrix from the backend. */
  const can = (moduleCode, action = "access") => {
    const perms = state.value.user?.permissions || [];
    const p = perms.find((x) => x.module === moduleCode);
    if (!p) return false;
    if (action === "access") return true;
    if (action === "create") return !!p.canCreate;
    return p[action] && p[action] !== "no"; // read/update/delete scope
  };

  return {
    state,
    isAuthenticated,
    loadFromStorage,
    setSession,
    setUser,
    setCsrf,
    clear,
    can,
  };
};
