// Restore the session on load and enforce the 3-minute inactivity logout
// (brief: auto-logout after 3 min idle unless "remember me" is active).
const IDLE_MS = 3 * 60 * 1000;

export default defineNuxtPlugin(() => {
  const auth = useAuth();
  auth.loadFromStorage();

  // After a reload with an active session, refresh the CSRF token (and verify
  // the session is still valid) so mutating requests don't fail.
  if (auth.state.value.token) {
    const { ensureCsrf } = useAuthActions();
    ensureCsrf().catch(() => {});
  }

  let timer = null;

  const reset = () => {
    if (timer) clearTimeout(timer);
    if (!auth.state.value.token || auth.state.value.rememberMe) return;
    timer = setTimeout(async () => {
      const { logout } = useAuthActions();
      await logout();
    }, IDLE_MS);
  };

  ["mousemove", "keydown", "click", "scroll", "touchstart"].forEach((evt) =>
    window.addEventListener(evt, reset, { passive: true })
  );

  // (Re)start the timer whenever auth state changes.
  watch(
    () => [auth.state.value.token, auth.state.value.rememberMe],
    reset,
    { immediate: true }
  );
});
