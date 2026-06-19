<template>
  <div class="card">
    <div class="card-header">
      <h3 class="card-title">Detail Presensi — {{ MONTHS[month - 1] }} {{ year }}</h3>
      <div class="ms-auto"><button class="btn btn-outline-primary" @click="goBack()">Kembali</button></div>
    </div>
    <div class="table-responsive card-body p-0">
      <table class="table table-vcenter">
        <thead>
          <tr>
            <th>Tgl</th><th>Lokasi Checkin</th><th>Kehadiran</th>
            <th class="text-center">Durasi (Jam)</th><th class="text-center">Status</th>
            <th>Verifikasi</th><th>Verifikator</th><th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="pending"><td colspan="8" class="text-center text-secondary py-3">Memuat...</td></tr>
          <tr v-for="(r, i) in rows" :key="i">
            <td>{{ r.attendance_date }}</td>
            <td>{{ r.checkin_location || "-" }}</td>
            <td>{{ kehadiran(r.attendance_type) }}</td>
            <td class="text-center">{{ Number(r.duration_hours).toFixed(1) }}</td>
            <td class="text-center">
              <span :class="r.status === 'terpenuhi' ? 'badge bg-green' : 'badge bg-secondary'">
                {{ r.status === "terpenuhi" ? "Terpenuhi" : "Tidak terpenuhi" }}
              </span>
            </td>
            <td>{{ verif(r.verification_status) }}</td>
            <td>{{ r.verified_by_role || "-" }}</td>
            <td>{{ r.remarks || "-" }}</td>
          </tr>
          <tr v-if="!pending && !rows.length"><td colspan="8" class="text-center text-secondary py-3">Belum ada data presensi untuk periode ini</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Detail Presensi" });

const route = useRoute();
const api = useApi();
const { goBack } = useGoBack();

const MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const year = Number(route.query.year) || new Date().getFullYear();
const month = Number(route.query.month) || new Date().getMonth();

const { data, pending } = await useAsyncData(
  `att-detail-${route.params.id}-${year}-${month}`,
  () => api(`/attendances/${route.params.id}?year=${year}&month=${month}`).then((r) => r.data)
);
const rows = computed(() => data.value?.rows || []);

const kehadiran = (t) => ({ hadir: "Hadir", cuti: "Cuti", izin: "Izin", unpaid_leave: "Unpaid Leave" }[t] || t);
const verif = (v) => (v === "disetujui" ? "Disetujui" : v === "ditolak" ? "Ditolak" : "-");
</script>
