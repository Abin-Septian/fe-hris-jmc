<template>
  <div>
    <div v-if="message" class="alert py-2" :class="error ? 'alert-danger' : 'alert-success'">{{ message }}</div>

    <div class="card">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Tarif per km (Rp) <span class="text-danger">*</span></label>
            <div class="input-group">
              <input v-model.number="form.base_fare" type="number" min="0" class="form-control text-end" />
              <span class="input-group-text">/ km</span>
            </div>
            <small class="text-secondary">Pratinjau: {{ formatRupiah(form.base_fare || 0) }}</small>
          </div>

          <div class="col-md-6">
            <label class="form-label">Berlaku Mulai <span class="text-danger">*</span></label>
            <input v-model="form.effective_start" type="date" class="form-control" />
          </div>

          <div class="col-md-6">
            <label class="form-label">Minimum Kilometer</label>
            <input v-model.number="form.min_km" type="number" min="0" class="form-control" />
          </div>

          <div class="col-md-6">
            <label class="form-label">Maksimum Kilometer</label>
            <input v-model.number="form.max_km" type="number" min="0" class="form-control" />
          </div>

          <div class="col-12">
            <label class="form-check">
              <input v-model="form.is_active" type="checkbox" class="form-check-input" />
              <span class="form-check-label">Aktif (dipakai untuk perhitungan)</span>
            </label>
          </div>
        </div>
      </div>
      <div class="card-footer">
        <button class="btn btn-primary" :disabled="saving" @click="save">
          {{ saving ? "Menyimpan..." : editingId ? "Perbarui" : "Simpan" }}
        </button>
        <button v-if="editingId" class="btn btn-outline-secondary ms-2" @click="resetForm">Batal Edit</button>
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-header"><h3 class="card-title">Riwayat Setting</h3></div>
      <div class="table-responsive card-body p-0">
        <table class="table table-vcenter">
          <thead>
            <tr><th>Tarif/km</th><th>Berlaku</th><th>Min</th><th>Max</th><th>Aktif</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="s in settings" :key="s.id">
              <td>{{ formatRupiah(s.base_fare) }}</td>
              <td>{{ s.effective_start }}</td>
              <td>{{ s.min_km }}</td>
              <td>{{ s.max_km }}</td>
              <td><span :class="s.is_active ? 'badge bg-green' : 'badge bg-secondary'">{{ s.is_active ? "Ya" : "Tidak" }}</span></td>
              <td class="text-end">
                <button class="btn btn-sm btn-outline-primary" @click="edit(s)">Edit</button>
                <button class="btn btn-sm btn-outline-danger ms-1" @click="remove(s.id)">Hapus</button>
              </td>
            </tr>
            <tr v-if="!settings.length"><td colspan="6" class="text-center text-secondary py-3">Belum ada setting</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatRupiah } from "~/utils/formatRupiah.js";

const api = useApi();
const settings = ref([]);
const editingId = ref(null);
const saving = ref(false);
const message = ref("");
const error = ref(false);

const blank = () => ({ base_fare: null, effective_start: "", min_km: 5, max_km: 25, is_active: true });
const form = reactive(blank());

const load = async () => {
  const res = await api("/transport/settings");
  settings.value = res.data;
};

const resetForm = () => { Object.assign(form, blank()); editingId.value = null; };

const edit = (s) => {
  editingId.value = s.id;
  Object.assign(form, {
    base_fare: Number(s.base_fare), effective_start: s.effective_start,
    min_km: Number(s.min_km), max_km: Number(s.max_km), is_active: !!s.is_active,
  });
};

const save = async () => {
  saving.value = true; message.value = ""; error.value = false;
  try {
    if (editingId.value) await api(`/transport/settings/${editingId.value}`, { method: "PUT", body: { ...form } });
    else await api("/transport/settings", { method: "POST", body: { ...form } });
    message.value = "Setting tersimpan.";
    resetForm();
    await load();
  } catch (e) {
    error.value = true;
    message.value = e.data?.errors ? Object.values(e.data.errors)[0] : e.data?.message || "Gagal menyimpan";
  } finally {
    saving.value = false;
  }
};

const remove = async (id) => {
  if (!confirm("Hapus setting ini?")) return;
  try { await api(`/transport/settings/${id}`, { method: "DELETE" }); await load(); }
  catch (e) { error.value = true; message.value = e.data?.message || "Gagal menghapus"; }
};

onMounted(load);
</script>
