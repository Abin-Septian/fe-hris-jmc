<script setup>
definePageMeta({ title: "Data Pegawai", layout: false });
useSeoMeta({ title: "Data Pegawai" });

import { IconPencil, IconPlus, IconSearch, IconTrash, IconFileDescription, IconCloudDownload } from "@tabler/icons-vue";
import { formatDateID } from "~/utils/formatDate.js";

const api = useApi();
const config = useRuntimeConfig();
const { can } = useAuth();
const apiOrigin = config.public.apiBase.replace(/\/api$/, "");

const search = ref("");
const minYears = ref("");
const maxYears = ref("");
const positionId = ref("");
const employmentType = ref("");
const sort = ref("name");
const dir = ref("asc");
const page = ref(1);
const perPage = 10;
const selected = ref([]);

const positions = ref([]);
onMounted(async () => { positions.value = (await api("/master/positions")).data; });

const queryString = () =>
  `page=${page.value}&perPage=${perPage}&sort=${sort.value}&dir=${dir.value}` +
  `&search=${encodeURIComponent(search.value)}` +
  (positionId.value ? `&position_ids=${positionId.value}` : "") +
  (employmentType.value ? `&employment_type=${employmentType.value}` : "") +
  (minYears.value !== "" ? `&min_years=${minYears.value}` : "") +
  (maxYears.value !== "" ? `&max_years=${maxYears.value}` : "");

const { data, pending, refresh } = await useAsyncData(
  "employees",
  () => api(`/employees?${queryString()}`),
  { watch: [page] }
);
const rows = computed(() => data.value?.data || []);
const meta = computed(() => data.value?.meta || { total: 0, totalPages: 1 });

const applyFilter = () => { page.value = 1; refresh(); };
const go = (p) => { if (p >= 1 && p <= (meta.value.totalPages || 1)) page.value = p; };
const setSort = (col) => { if (sort.value === col) dir.value = dir.value === "asc" ? "desc" : "asc"; else { sort.value = col; dir.value = "asc"; } refresh(); };

const download = (path, filename) => {
  // Authenticated file download via fetch + blob (Authorization header needed).
  const token = useAuth().state.value.token;
  fetch(`${config.public.apiBase}${path}`, { headers: { Authorization: `Bearer ${token}` } })
    .then((r) => r.blob())
    .then((b) => {
      const url = URL.createObjectURL(b);
      const a = document.createElement("a");
      a.href = url; a.download = filename; a.click();
      URL.revokeObjectURL(url);
    });
};

const remove = async (item) => {
  if (!confirm(`Hapus pegawai ${item.name}?`)) return;
  try { await api(`/employees/${item.id}`, { method: "DELETE" }); await refresh(); }
  catch (e) { alert(e.data?.message || "Gagal menghapus"); }
};

const toggleSelectAll = (e) => { selected.value = e.target.checked ? rows.value.map((r) => r.id) : []; };
const setStatus = async (active) => {
  if (!selected.value.length) return;
  await api("/employees/status", { method: "PATCH", body: { ids: selected.value, active } });
  selected.value = [];
  await refresh();
};
</script>

<template>
  <NuxtLayout name="default">
    <template #actions>
      <div class="d-flex gap-2">
        <button v-if="can('employee','create')" class="btn btn-primary" @click="navigateTo('/pegawai/form')">
          <IconPlus size="20" />Data Baru
        </button>
        <button class="btn btn-outline-primary" @click="download(`/employees/export/excel?${queryString()}`, 'daftar-pegawai.xlsx')">Excel</button>
        <button class="btn btn-outline-primary" @click="download(`/employees/export/pdf?${queryString()}`, 'daftar-pegawai.pdf')">PDF</button>
      </div>
    </template>

    <div class="card">
      <div class="card-header">
        <div class="d-flex flex-wrap gap-2 ms-auto align-items-center">
          <div class="d-flex align-items-center gap-1">
            <span class="text-nowrap">Masa Kerja</span>
            <input v-model="minYears" type="number" min="0" class="form-control" style="width:60px" />
            -
            <input v-model="maxYears" type="number" min="0" class="form-control" style="width:60px" />
          </div>
          <select v-model="positionId" class="form-select" style="width:160px">
            <option value="">Semua Jabatan</option>
            <option v-for="p in positions" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
          <select v-model="employmentType" class="form-select" style="width:150px">
            <option value="">Status Kontrak</option>
            <option value="pkwtt">PKWTT</option>
            <option value="pkwt">PKWT</option>
            <option value="magang">Magang</option>
          </select>
          <div class="input-group" style="width:200px">
            <input v-model.trim="search" type="text" class="form-control" placeholder="Cari Data ..." @keyup.enter="applyFilter" />
            <button class="btn" type="button" @click="applyFilter"><IconSearch /></button>
          </div>
        </div>
      </div>

      <div v-if="selected.length" class="card-body py-2 border-bottom bg-light">
        <span class="me-2">{{ selected.length }} dipilih:</span>
        <button class="btn btn-sm btn-green" @click="setStatus(true)">Aktifkan</button>
        <button class="btn btn-sm btn-secondary ms-1" @click="setStatus(false)">Nonaktifkan</button>
      </div>

      <div class="table-responsive card-body p-0">
        <table class="table table-vcenter">
          <thead>
            <tr>
              <th width="5"><input type="checkbox" @change="toggleSelectAll" /></th>
              <th width="5">No</th>
              <th width="15" class="text-center">Aksi</th>
              <th style="cursor:pointer" @click="setSort('nip')">NIP ⬍</th>
              <th style="cursor:pointer" @click="setSort('name')">Nama ⬍</th>
              <th style="cursor:pointer" @click="setSort('position')">Jabatan ⬍</th>
              <th style="cursor:pointer" @click="setSort('joined_at')">Tanggal Masuk ⬍</th>
              <th style="cursor:pointer" @click="setSort('masa_kerja')">Masa Kerja ⬍</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pending"><td colspan="8" class="text-center text-secondary py-3">Memuat...</td></tr>
            <tr v-for="(item, index) in rows" :key="item.id">
              <td><input type="checkbox" :value="item.id" v-model="selected" /></td>
              <td class="text-center">{{ (page - 1) * perPage + index + 1 }}</td>
              <td class="text-nowrap">
                <div class="d-flex gap-2">
                  <NuxtLink v-if="can('employee','update')" :to="`/pegawai/form/${item.id}`" class="text-dark" title="Edit"><IconPencil size="20" /></NuxtLink>
                  <NuxtLink :to="`/pegawai/${item.nip}`" class="text-dark" title="Detail"><IconFileDescription size="20" /></NuxtLink>
                  <a href="#" class="text-dark" title="Download PDF" @click.prevent="download(`/employees/${item.id}/export/pdf`, `pegawai-${item.nip}.pdf`)"><IconCloudDownload size="20" /></a>
                  <a v-if="can('employee','delete')" href="#" class="text-danger" title="Hapus" @click.prevent="remove(item)"><IconTrash size="20" /></a>
                </div>
              </td>
              <td>{{ item.nip }}</td>
              <td>{{ item.name }}</td>
              <td>{{ item.position_name }}</td>
              <td>{{ formatDateID(item.joined_at) }}</td>
              <td>{{ item.masa_kerja }}</td>
            </tr>
            <tr v-if="!pending && !rows.length"><td colspan="8" class="text-center text-secondary py-3">Tidak ada data</td></tr>
          </tbody>
        </table>
      </div>

      <div class="card-footer d-flex align-items-center">
        <p class="m-0 text-secondary">Total {{ meta.total }} pegawai</p>
        <ul class="pagination ms-auto m-0">
          <li class="page-item" :class="{ disabled: page <= 1 }"><a class="page-link" href="#" @click.prevent="go(page - 1)">prev</a></li>
          <li class="page-item active"><span class="page-link">{{ page }} / {{ meta.totalPages || 1 }}</span></li>
          <li class="page-item" :class="{ disabled: page >= (meta.totalPages || 1) }"><a class="page-link" href="#" @click.prevent="go(page + 1)">next</a></li>
        </ul>
      </div>
    </div>
  </NuxtLayout>
</template>
