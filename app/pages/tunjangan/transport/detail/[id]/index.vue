<template>
  <div>
    <h3 class="card-title">Tunjangan Transport - {{ monthName }} {{ year }}</h3>
    <div class="card">
      <div class="card-header">
        <button
          v-if="canCalculate"
          class="btn btn-primary"
          :disabled="calculating"
          @click="hitung"
        >
          {{ calculating ? "Menghitung..." : "Hitung Tunjangan" }}
        </button>
        <div class="ms-auto">
          <div class="input-group">
            <input v-model.trim="search" type="text" class="form-control" placeholder="Cari Data ..." />
            <button class="btn" type="button"><IconSearch stroke="{2}" /></button>
          </div>
        </div>
      </div>

      <div v-if="message" class="alert alert-info m-3 mb-0 py-2">{{ message }}</div>

      <div class="table-responsive card-body p-0">
        <table class="table table-vcenter">
          <thead>
            <tr>
              <th width="5">No</th>
              <th @click="sortBy('employee_name')" style="cursor:pointer">Nama Penerima ⬍</th>
              <th class="text-center" @click="sortBy('rounded_km')" style="cursor:pointer">Km ⬍</th>
              <th class="text-center" @click="sortBy('attendance_days')" style="cursor:pointer">Hari ⬍</th>
              <th class="text-end" @click="sortBy('nominal')" style="cursor:pointer">Nominal ⬍</th>
              <th class="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pending"><td colspan="6" class="text-center text-secondary py-3">Memuat...</td></tr>
            <tr v-for="(item, index) in sortedRows" :key="item.id">
              <td class="text-center">{{ index + 1 }}</td>
              <td>{{ item.employee_name }}</td>
              <td class="text-center">{{ item.rounded_km }}</td>
              <td class="text-center">{{ item.attendance_days }}</td>
              <td class="text-end">{{ formatRupiah(item.nominal) }}</td>
              <td class="text-center">
                <span :class="item.eligibility_status === 'eligible' ? 'badge bg-green' : 'badge bg-secondary'">
                  {{ item.eligibility_status === "eligible" ? "Berhak" : "Tidak" }}
                </span>
              </td>
            </tr>
            <tr v-if="!pending && !rows.length"><td colspan="6" class="text-center text-secondary py-3">Belum dihitung. Klik "Hitung Tunjangan".</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Detail Tunjangan Transport" });

import { IconSearch } from "@tabler/icons-vue";
import { formatRupiah } from "~/utils/formatRupiah.js";

const route = useRoute();
const api = useApi();
const { can } = useAuth();

// Route param "id" carries "<year>-<month>".
const [year, month] = String(route.params.id).split("-").map(Number);
const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const monthName = MONTHS[month - 1] || "";
const canCalculate = computed(() => can("transport_allowance", "read"));

const search = ref("");
const message = ref("");
const calculating = ref(false);
const sortKey = ref("employee_name");
const sortDir = ref("asc");

const { data, pending, refresh } = await useAsyncData(
  `transport-detail-${year}-${month}`,
  () => api(`/transport/periods/${year}/${month}`).then((r) => r.data)
);

const rows = computed(() => data.value?.details || []);

const sortBy = (k) => {
  if (sortKey.value === k) sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
  else { sortKey.value = k; sortDir.value = "asc"; }
};

const sortedRows = computed(() => {
  let list = [...rows.value];
  if (search.value) {
    const q = search.value.toLowerCase();
    list = list.filter((r) => r.employee_name.toLowerCase().includes(q));
  }
  list.sort((a, b) => {
    const av = a[sortKey.value], bv = b[sortKey.value];
    const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
    return sortDir.value === "asc" ? cmp : -cmp;
  });
  return list;
});

const hitung = async () => {
  calculating.value = true;
  message.value = "";
  try {
    await api(`/transport/periods/${year}/${month}/calculate`, { method: "POST" });
    await refresh();
    message.value = "Perhitungan tunjangan selesai.";
  } catch (e) {
    message.value = e.data?.message || "Gagal menghitung tunjangan";
  } finally {
    calculating.value = false;
  }
};
</script>
