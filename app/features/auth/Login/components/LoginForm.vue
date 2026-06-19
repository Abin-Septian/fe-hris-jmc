<template>
  <div>
    <!-- Global error -->
    <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>

    <!-- STEP 1: credentials + captcha -->
    <form v-if="step === 'credentials'" @submit.prevent="submitLogin">
      <div class="mb-2">
        <input
          v-model.trim="form.identifier"
          type="text"
          class="form-control py-3 border-0 bg-light text-dark"
          placeholder="Username / Email / No. HP"
          required
        />
      </div>

      <div class="mb-2">
        <input
          v-model="form.password"
          type="password"
          class="form-control py-3 border-0 bg-light text-dark"
          placeholder="Password"
          required
        />
      </div>

      <!-- Captcha -->
      <div class="mb-2">
        <div class="d-flex align-items-center gap-2">
          <div
            class="bg-white rounded border p-1"
            style="min-width: 140px"
            v-html="captcha.image"
          ></div>
          <button
            type="button"
            class="btn btn-sm btn-outline-secondary"
            @click="loadCaptcha"
            title="Muat ulang captcha"
          >
            &#x21bb;
          </button>
        </div>
        <input
          v-model.trim="form.captchaAnswer"
          type="text"
          class="form-control py-3 border-0 bg-light text-dark mt-2"
          placeholder="Masukkan kode captcha"
          autocomplete="off"
          required
        />
      </div>

      <div class="mb-2">
        <label class="form-check">
          <input
            v-model="form.rememberMe"
            type="checkbox"
            class="form-check-input"
          />
          <span class="form-check-label">Remember Me</span>
        </label>
      </div>

      <div class="d-grid mt-4">
        <button
          class="btn btn-primary text-uppercase shadow py-3"
          type="submit"
          :disabled="loading"
        >
          {{ loading ? "Memproses..." : "Masuk" }}
        </button>
      </div>
    </form>

    <!-- STEP 2: OTP -->
    <form v-else @submit.prevent="submitOtp">
      <p class="text-secondary">
        Kode OTP {{ otpLength }} digit telah dikirim ke
        <strong>{{ otpSentTo }}</strong
        >. Berlaku {{ Math.round(otpTtl / 60) }} menit.
      </p>
      <div class="mb-2">
        <input
          v-model.trim="otp"
          type="text"
          inputmode="numeric"
          maxlength="8"
          class="form-control py-3 border-0 bg-light text-dark text-center fs-2"
          placeholder="____"
          autocomplete="one-time-code"
          required
        />
      </div>
      <div class="d-grid mt-3 gap-2">
        <button class="btn btn-primary py-3" type="submit" :disabled="loading">
          {{ loading ? "Memverifikasi..." : "Verifikasi OTP" }}
        </button>
        <button
          class="btn btn-link"
          type="button"
          @click="backToCredentials"
        >
          Kembali
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
const { getCaptcha, login, verifyOtp } = useAuthActions();

const step = ref("credentials");
const loading = ref(false);
const error = ref("");

const form = reactive({
  identifier: "",
  password: "",
  captchaAnswer: "",
  captchaToken: "",
  rememberMe: false,
});
const captcha = reactive({ image: "", token: "" });

const otp = ref("");
const challengeToken = ref("");
const otpSentTo = ref("");
const otpTtl = ref(180);
const otpLength = ref(4);

const loadCaptcha = async () => {
  try {
    const res = await getCaptcha();
    captcha.image = res.data.image;
    captcha.token = res.data.token;
    form.captchaAnswer = "";
  } catch {
    error.value = "Gagal memuat captcha. Pastikan server backend berjalan.";
  }
};

const submitLogin = async () => {
  error.value = "";
  loading.value = true;
  try {
    const res = await login({
      identifier: form.identifier,
      password: form.password,
      captchaToken: captcha.token,
      captchaAnswer: form.captchaAnswer,
      rememberMe: form.rememberMe,
    });
    challengeToken.value = res.data.challengeToken;
    otpSentTo.value = res.data.otpSentTo;
    otpTtl.value = res.data.expiresInSeconds;
    step.value = "otp";
  } catch (e) {
    error.value = e.data?.message || "Login gagal";
    await loadCaptcha(); // refresh captcha after a failed attempt
  } finally {
    loading.value = false;
  }
};

const submitOtp = async () => {
  error.value = "";
  loading.value = true;
  try {
    await verifyOtp({
      challengeToken: challengeToken.value,
      otp: otp.value,
      rememberMe: form.rememberMe,
    });
    await navigateTo("/");
  } catch (e) {
    error.value = e.data?.message || "Verifikasi OTP gagal";
  } finally {
    loading.value = false;
  }
};

const backToCredentials = () => {
  step.value = "credentials";
  otp.value = "";
  loadCaptcha();
};

onMounted(loadCaptcha);
</script>
