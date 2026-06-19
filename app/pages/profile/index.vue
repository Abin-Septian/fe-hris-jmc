<template>
  <div class="row g-3">
    <div class="col-lg-6">
      <div class="card">
        <div class="card-header"><h3 class="card-title">My Profile</h3></div>
        <div class="card-body">
          <div class="mb-3"><label class="form-label">Nama</label><input :value="user?.name" class="form-control" disabled /></div>
          <div class="mb-3"><label class="form-label">Username</label><input :value="user?.username" class="form-control" disabled /></div>
          <div class="mb-3"><label class="form-label">Email</label><input :value="user?.email" class="form-control" disabled /></div>
          <div class="mb-3"><label class="form-label">Role</label><input :value="user?.role_name" class="form-control" disabled /></div>
        </div>
      </div>
    </div>

    <div class="col-lg-6">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Ubah Password</h3></div>
        <div class="card-body">
          <div v-if="message" class="alert py-2" :class="error ? 'alert-danger' : 'alert-success'">{{ message }}</div>
          <div class="mb-3">
            <label class="form-label">Password Saat Ini</label>
            <input v-model="pw.currentPassword" type="password" class="form-control" />
          </div>
          <div class="mb-3">
            <label class="form-label">Password Baru</label>
            <input v-model="pw.newPassword" type="password" class="form-control" />
            <small class="text-secondary">Min 8, ada huruf besar/kecil & karakter khusus, tanpa spasi.</small>
          </div>
        </div>
        <div class="card-footer">
          <button class="btn btn-primary" :disabled="saving" @click="save">{{ saving ? "Menyimpan..." : "Simpan" }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "My Profile" });
useSeoMeta({ title: "My Profile" });

const { state } = useAuth();
const { changePassword } = useAuthActions();

const user = computed(() => state.value.user);
const pw = reactive({ currentPassword: "", newPassword: "" });
const saving = ref(false);
const message = ref("");
const error = ref(false);

const save = async () => {
  saving.value = true; message.value = ""; error.value = false;
  try {
    await changePassword({ ...pw });
    message.value = "Password berhasil diperbarui.";
    pw.currentPassword = ""; pw.newPassword = "";
  } catch (e) {
    error.value = true;
    message.value = e.data?.errors ? Object.values(e.data.errors)[0] : e.data?.message || "Gagal mengubah password";
  } finally {
    saving.value = false;
  }
};
</script>
