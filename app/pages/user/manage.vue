<template>
  <NuxtLayout name="default">
    <template #actions>
      <button class="btn btn-primary" @click="openCreate"><IconPlus stroke="{3}" size="20" />Tambah</button>
    </template>

    <div class="card">
      <div class="card-header">
        <div class="d-flex gap-2 ms-auto">
          <div class="input-group">
            <input v-model.trim="search" type="text" class="form-control" placeholder="Cari Data ..." @keyup.enter="reload" />
            <button class="btn" type="button" @click="reload"><IconSearch stroke="{2}" /></button>
          </div>
        </div>
      </div>
      <div class="table-responsive card-body p-0">
        <table class="table table-vcenter">
          <thead>
            <tr>
              <th width="5">No</th><th width="15">Aksi</th>
              <th>Nama Pengguna</th><th>Username</th><th>Jabatan</th><th>Departemen</th><th>Role</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pending"><td colspan="8" class="text-center text-secondary py-3">Memuat...</td></tr>
            <tr v-for="(item, index) in rows" :key="item.id">
              <td class="text-center">{{ (page - 1) * perPage + index + 1 }}</td>
              <td class="text-nowrap">
                <div class="d-flex gap-2">
                  <a href="#" class="text-dark" title="Edit" @click.prevent="openEdit(item)"><IconPencil size="20" /></a>
                  <a href="#" class="text-danger" title="Hapus" @click.prevent="remove(item)"><IconTrash size="20" /></a>
                </div>
              </td>
              <td>{{ item.name }}</td>
              <td>{{ item.username }}</td>
              <td>{{ item.position_name || "-" }}</td>
              <td>{{ item.department_name || "-" }}</td>
              <td>{{ item.role_name }}</td>
              <td>
                <span :class="item.status === 'active' ? 'badge bg-green' : 'badge bg-secondary'">
                  {{ item.status === "active" ? "Aktif" : "Nonaktif" }}
                </span>
              </td>
            </tr>
            <tr v-if="!pending && !rows.length"><td colspan="8" class="text-center text-secondary py-3">Tidak ada data</td></tr>
          </tbody>
        </table>
      </div>
      <div class="card-footer d-flex align-items-center">
        <p class="m-0 text-secondary">Total {{ meta.total }} user</p>
        <ul class="pagination ms-auto m-0">
          <li class="page-item" :class="{ disabled: page <= 1 }"><a class="page-link" href="#" @click.prevent="go(page - 1)">prev</a></li>
          <li class="page-item active"><span class="page-link">{{ page }} / {{ meta.totalPages || 1 }}</span></li>
          <li class="page-item" :class="{ disabled: page >= (meta.totalPages || 1) }"><a class="page-link" href="#" @click.prevent="go(page + 1)">next</a></li>
        </ul>
      </div>
    </div>

    <!-- Controlled modal -->
    <div v-if="modal.open" class="modal modal-blur d-block" tabindex="-1" style="background: rgba(0,0,0,.4)">
      <div class="modal-dialog modal-dialog-centered" role="document">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ modal.editId ? "Edit User" : "Tambah User" }}</h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <div v-if="formError" class="alert alert-danger py-2">{{ formError }}</div>

            <!-- Nama Pengguna (autosuggest dari data pegawai) -->
            <div class="mb-3 position-relative">
              <label class="form-label">Nama Pengguna <span class="text-danger">*</span></label>
              <input
                v-model="empQuery" type="text" class="form-control" :disabled="!!modal.editId"
                placeholder="Ketik min. 2 huruf nama pegawai" @input="searchEmployees" autocomplete="off"
              />
              <div v-if="empSuggestions.length" class="list-group position-absolute w-100 shadow" style="z-index: 20">
                <button v-for="e in empSuggestions" :key="e.id" type="button" class="list-group-item list-group-item-action" @click="pickEmployee(e)">
                  {{ e.name }} <small class="text-secondary">({{ e.nip }})</small>
                </button>
              </div>
            </div>

            <!-- Username -->
            <div class="mb-3">
              <label class="form-label">Username <span class="text-danger">*</span></label>
              <input v-model.trim="form.username" type="text" class="form-control" @keyup="checkUsername" placeholder="min 6, huruf kecil & angka" />
              <small v-if="usernameMsg" :class="usernameOk ? 'text-green' : 'text-danger'">{{ usernameMsg }}</small>
            </div>

            <!-- Password (generate) -->
            <div v-if="!modal.editId" class="mb-3">
              <label class="form-label">Password <span class="text-danger">*</span></label>
              <div class="input-group">
                <input v-model="form.password" type="text" class="form-control" readonly />
                <button class="btn btn-primary" type="button" @click="genPassword">Generate</button>
              </div>
              <small class="text-secondary">Min 8, ada huruf besar/kecil & karakter khusus, tanpa spasi.</small>
            </div>

            <!-- Role -->
            <div class="mb-3">
              <label class="form-label">Role <span class="text-danger">*</span></label>
              <select v-model.number="form.role_id" class="form-select">
                <option :value="null" disabled>Pilih role</option>
                <option v-for="r in roleOptions" :key="r.id" :value="r.id">{{ r.name }}</option>
              </select>
            </div>

            <!-- Status -->
            <div>
              <label class="form-check">
                <input v-model="form.status" type="checkbox" class="form-check-input" />
                <span class="form-check-label">Aktif</span>
              </label>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn" @click="closeModal">Kembali</button>
            <button type="button" class="btn btn-primary" :disabled="saving" @click="save">
              {{ saving ? "Menyimpan..." : "Simpan" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
definePageMeta({ title: "Manajemen User", layout: false });
useSeoMeta({ title: "Manajemen User" });

import { IconPencil, IconPlus, IconSearch, IconTrash } from "@tabler/icons-vue";

const api = useApi();
const search = ref("");
const page = ref(1);
const perPage = 10;

const { data, pending, refresh } = await useAsyncData(
  "users",
  () => api(`/users?page=${page.value}&perPage=${perPage}&search=${encodeURIComponent(search.value)}`),
  { watch: [page] }
);
const rows = computed(() => data.value?.data || []);
const meta = computed(() => data.value?.meta || { total: 0, totalPages: 1 });

const roleOptions = ref([]);
onMounted(async () => { roleOptions.value = (await api("/master/roles")).data; });

const reload = () => { page.value = 1; refresh(); };
const go = (p) => { if (p >= 1 && p <= (meta.value.totalPages || 1)) page.value = p; };

// ---- Modal / form ----
const modal = reactive({ open: false, editId: null });
const blank = () => ({ employee_id: null, name: "", username: "", password: "", role_id: null, email: "", status: true });
const form = reactive(blank());
const formError = ref("");
const saving = ref(false);

const empQuery = ref("");
const empSuggestions = ref([]);
const usernameMsg = ref("");
const usernameOk = ref(false);

const openCreate = () => { Object.assign(form, blank()); modal.editId = null; empQuery.value = ""; empSuggestions.value = []; usernameMsg.value = ""; formError.value = ""; modal.open = true; };
const openEdit = (item) => {
  Object.assign(form, { employee_id: item.id, name: item.name, username: item.username, role_id: null, email: "", status: item.status === "active" });
  modal.editId = item.id; empQuery.value = item.name; usernameMsg.value = ""; formError.value = "";
  // role_id resolved from name
  const r = roleOptions.value.find((x) => x.name === item.role_name);
  if (r) form.role_id = r.id;
  modal.open = true;
};
const closeModal = () => { modal.open = false; };

let empTimer = null;
const searchEmployees = () => {
  clearTimeout(empTimer);
  const q = empQuery.value.trim();
  if (q.length < 2) { empSuggestions.value = []; return; }
  empTimer = setTimeout(async () => {
    empSuggestions.value = (await api(`/master/employees?q=${encodeURIComponent(q)}`)).data;
  }, 250);
};
const pickEmployee = (e) => {
  form.employee_id = e.id; form.name = e.name; empQuery.value = e.name; empSuggestions.value = [];
};

let unameTimer = null;
const checkUsername = () => {
  clearTimeout(unameTimer);
  const u = form.username;
  if (!u) { usernameMsg.value = ""; return; }
  if (!/^[a-z0-9]{6,}$/.test(u)) { usernameOk.value = false; usernameMsg.value = "Min 6, huruf kecil & angka, tanpa spasi"; return; }
  unameTimer = setTimeout(async () => {
    try {
      const res = await api(`/users/check-username?username=${encodeURIComponent(u)}${modal.editId ? "&exceptId=" + modal.editId : ""}`);
      usernameOk.value = res.data.available;
      usernameMsg.value = res.data.available ? "Username tersedia" : "Username sudah dipakai";
    } catch (e) { usernameOk.value = false; usernameMsg.value = e.data?.errors?.username || "Tidak valid"; }
  }, 300);
};

const genPassword = async () => { form.password = (await api("/users/suggest-password")).data.password; };

const save = async () => {
  saving.value = true; formError.value = "";
  try {
    if (modal.editId) {
      await api(`/users/${modal.editId}`, { method: "PUT", body: { name: form.name, username: form.username, role_id: form.role_id, email: form.email || undefined, status: form.status } });
    } else {
      await api("/users", { method: "POST", body: { ...form, email: form.email || undefined } });
    }
    closeModal();
    await refresh();
  } catch (e) {
    formError.value = e.data?.errors ? Object.values(e.data.errors)[0] : e.data?.message || "Gagal menyimpan";
  } finally {
    saving.value = false;
  }
};

const remove = async (item) => {
  if (!confirm(`Hapus user ${item.username}?`)) return;
  try { await api(`/users/${item.id}`, { method: "DELETE" }); await refresh(); }
  catch (e) { alert(e.data?.message || "Gagal menghapus"); }
};
</script>
