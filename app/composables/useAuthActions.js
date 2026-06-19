// Auth operations that talk to the backend: captcha, login, OTP verify,
// fetch current user, logout, and change password.
export const useAuthActions = () => {
  const api = useApi();
  const auth = useAuth();

  // Fetch (and store) a fresh CSRF token; needed after a page reload while
  // logged in, before any mutating request.
  const ensureCsrf = async () => {
    const res = await api("/auth/csrf");
    auth.setCsrf(res.data.csrfToken);
    return res.data.csrfToken;
  };

  const getCaptcha = async () => {
    const res = await api("/auth/captcha");
    auth.setCsrf(res.data.csrfToken); // captcha also seeds the CSRF token
    return res;
  };

  // Step 1 -> returns { challengeToken, otpSentTo, expiresInSeconds }
  const login = (payload) =>
    api("/auth/login", { method: "POST", body: payload });

  // Step 2 -> stores session and returns the user profile
  const verifyOtp = async ({ challengeToken, otp, rememberMe }) => {
    const res = await api("/auth/verify-otp", {
      method: "POST",
      body: { challengeToken, otp },
    });
    auth.setSession({
      token: res.data.accessToken,
      user: res.data.user,
      rememberMe: !!rememberMe,
    });
    if (res.data.csrfToken) auth.setCsrf(res.data.csrfToken);
    return res.data.user;
  };

  const fetchMe = async () => {
    const res = await api("/auth/me");
    auth.setUser(res.data);
    return res.data;
  };

  const logout = async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      /* ignore network errors on logout */
    }
    auth.clear();
    await navigateTo("/Login");
  };

  const changePassword = (body) =>
    api("/auth/change-password", { method: "POST", body });

  return { ensureCsrf, getCaptcha, login, verifyOtp, fetchMe, logout, changePassword };
};
