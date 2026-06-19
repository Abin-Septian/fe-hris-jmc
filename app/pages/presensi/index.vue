<template>
  <div class="card">
    <div class="card-header">
      <h3 class="card-title">Rekap Presensi</h3>
      <div class="d-flex gap-2 ms-auto align-items-center flex-wrap">
        <select v-model.number="month" class="form-select" style="width:140px" @change="refresh">
          <option v-for="(m, i) in MONTHS" :key="i" :value="i + 1">{{ m }}</option>
        </select>
        <select v-model.number="year" class="form-select" style="width:110px" @change="refresh">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
        <button class="btn btn-outline-primary" @click="downloadTemplate">Template Excel</button>
        <button v-if="canImport" class="btn btn-primary" @click="triggerUpload" :disabled="importing">
          {{ importing ? "Memproses..." : "Import Excel" }}
        </button>
        <input ref="fileInput" type="file" accept=".xlsx,.xls" hidden @change="onFile" />
      </div>
    </div>

    <div v-if="importMsg" class="alert m-3 mb-0 py-2" :class="importError ? 'alert-danger' : 'alert-info'">{{ importMsg }}</div>

    <div class="table-responsive card-body p-0">
      <table class="table table-vcenter">
        <thead>
          <tr>
            <th width="5">No</th><th>Nama</th><th>Jabatan</th>
            <th class="text-center">Hadir</th><th class="text-center">Status Hadir</th>
            <th class="text-center">Cuti</th><th class="text-center">Kuota Cuti</th>
            <th class="text-center">Izin</th><th class="text-center">Kuota Izin</th>
            <th class="text-center">Unpaid</th><th class="text-center">Kuota Unpaid</th>
            <th class="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="pending"><td colspan="12" class="text-center text-secondary py-3">Memuat...</td></tr>
          <tr v-for="(item, index) in rows" :key="item.employee_id">
            <td class="text-center">{{ index + 1 }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.position_name || "-" }}</td>
            <td class="text-center">{{ Number(item.hadir).toFixed(1) }}</td>
            <td class="text-center">
              <span :class="item.status_hadir === 'terpenuhi' ? 'badge bg-green' : 'badge bg-secondary'">
                {{ item.status_hadir === "terpenuhi" ? "Terpenuhi" : "Tidak terpenuhi" }}
              </span>
            </td>
            <td class="text-center">{{ Number(item.cuti).toFixed(1) }}</td>
            <td class="text-center">{{ Number(item.kuota_cuti).toFixed(1) }}</td>
            <td class="text-center">{{ Number(item.izin).toFixed(1) }}</td>
            <td class="text-center">{{ Number(item.kuota_izin).toFixed(1) }}</td>
            <td class="text-center">{{ Number(item.unpaid_leave).toFixed(1) }}</td>
            <td class="text-center">{{ Number(item.kuota_unpaid_leave).toFixed(1) }}</td>
            <td class="text-center">
              <NuxtLink :to="`/presensi/${item.employee_id}?year=${year}&month=${month}`" class="btn btn-sm btn-primary">View</NuxtLink>
            </td>
          </tr>
          <tr v-if="!pending && !rows.length"><td colspan="12" class="text-center text-secondary py-3">Tidak ada data</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Presensi" });
useSeoMeta({ title: "Presensi" });

const api = useApi();
const config = useRuntimeConfig();
const auth = useAuth();
const { can } = auth;
const canImport = computed(() => can("attendance", "create"));

const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const now = new Date();
// Default to N-1 month (brief).
const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
const year = ref(prev.getFullYear());
const month = ref(prev.getMonth() + 1);
const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

const { data, pending, refresh } = await useAsyncData(
  "attendance-recap",
  () => api(`/attendances?year=${year.value}&month=${month.value}`).then((r) => r.data)
);
const rows = computed(() => data.value?.rows || []);

// ---- Template download (authenticated) ----
const downloadTemplate = async () => {
  const r = await fetch(`${config.public.apiBase}/attendances/template`, {
    headers: { Authorization: `Bearer ${auth.state.value.token}` },
  });
  const blob = await r.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "template-presensi.xlsx"; a.click();
  URL.revokeObjectURL(url);
};

// ---- Import + poll background status ----
const fileInput = ref(null);
const importing = ref(false);
const importMsg = ref("");
const importError = ref(false);
const triggerUpload = () => fileInput.value?.click();

const onFile = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  importing.value = true; importError.value = false;
  importMsg.value = "Mengunggah & memproses presensi di latar belakang...";
  try {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("year", year.value);
    fd.append("month", month.value);
    const res = await api("/attendances/import", { method: "POST", body: fd });
    await pollStatus(res.data.importId);
  } catch (err) {
    importError.value = true;
    importMsg.value = err.data?.message || "Gagal mengimpor presensi";
  } finally {
    importing.value = false;
    if (fileInput.value) fileInput.value.value = "";
  }
};

const pollStatus = async (id) => {
  for (let i = 0; i < 30; i++) {
    const s = (await api(`/attendances/imports/${id}`)).data;
    if (s.status === "completed") {
      importMsg.value = `Import selesai: ${s.processed_rows}/${s.total_rows} baris diproses.`;
      await refresh();
      return;
    }
    if (s.status === "failed") {
      importError.value = true;
      importMsg.value = `Import gagal: ${s.error_message || "unknown"}`;
      return;
    }
    await new Promise((r) => setTimeout(r, 800));
  }
  importMsg.value = "Import masih berjalan, muat ulang halaman beberapa saat lagi.";
};
</script>
