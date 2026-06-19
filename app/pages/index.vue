<script setup>
definePageMeta({ title: "Dashboard" });
useSeoMeta({ title: "Dashboard" });

import { formatRupiah } from "~/utils/formatRupiah";

const api = useApi();
const config = useRuntimeConfig();

const { data: dash, pending } = await useAsyncData("dashboard", () =>
  api("/dashboard").then((r) => r.data)
);

const widgets = computed(() => dash.value?.widgets || null);

const statusOptions = computed(() => ({
  chart: { type: "donut", height: 200 },
  labels: widgets.value?.statusChart.labels || [],
  colors: ["rgba(84,128,199,1)", "rgba(43,80,142,1)", "rgba(254,126,0,1)"],
  legend: { position: "bottom" },
}));
const genderOptions = computed(() => ({
  chart: { type: "donut", height: 200 },
  labels: widgets.value?.genderChart.labels || [],
  colors: ["rgba(43,80,142,1)", "rgba(254,126,0,1)"],
  legend: { position: "bottom" },
}));

const cards = computed(() => {
  if (!widgets.value) return [];
  return [
    { title: "Total Pegawai", value: widgets.value.totalPegawai, bg: "linear-gradient(180deg,#549CE3,#4A7BB2)" },
    { title: "Total Pegawai Kontrak", value: widgets.value.totalKontrak, bg: "linear-gradient(180deg,#EACE5C,#D4A94D)" },
    { title: "Total Pegawai Tetap", value: widgets.value.totalTetap, bg: "linear-gradient(180deg,#20BF91,#1DA17D)" },
    { title: "Total Peserta Magang", value: widgets.value.totalMagang, bg: "linear-gradient(180deg,#F48968,#CD795D)" },
  ];
});

const photoUrl = (p) => (p ? config.public.apiBase.replace(/\/api$/, "") + p : "/favicon.png");
</script>

<template>
  <div>
    <div v-if="pending" class="text-secondary">Memuat dashboard...</div>

    <!-- Superadmin & Admin HRD: greeting only -->
    <div v-else-if="!widgets" class="card">
      <div class="card-body">
        <h2 class="mb-0">{{ dash?.greeting }}</h2>
      </div>
    </div>

    <!-- Manager HRD: full widgets -->
    <div v-else class="row g-3">
      <div class="col-12">
        <div class="card"><div class="card-body"><h3 class="mb-0">{{ dash.greeting }}</h3></div></div>
      </div>

      <div class="col-12">
        <div class="card"><div class="card-body"><div class="row g-3">
          <div class="col-md-6 col-lg-3" v-for="(c, i) in cards" :key="i">
            <div class="row align-items-center">
              <div class="col-auto">
                <div class="d-flex rounded-circle" :style="{ width: '56px', height: '56px', background: c.bg }">
                  <span class="m-auto text-white fw-bold">{{ c.value }}</span>
                </div>
              </div>
              <div class="col">
                <h3 class="fs-2 mb-1">{{ c.value }}</h3>
                <p class="text-secondary fw-light mb-0">{{ c.title }}</p>
              </div>
            </div>
          </div>
        </div></div></div>
      </div>

      <div class="col-md-6">
        <div class="card"><div class="card-body">
          <h3 class="card-title">Pegawai Berdasarkan Status Kontrak</h3>
          <ClientOnly>
            <apexchart type="donut" height="200" :options="statusOptions" :series="widgets.statusChart.series" />
          </ClientOnly>
        </div></div>
      </div>
      <div class="col-md-6">
        <div class="card"><div class="card-body">
          <h3 class="card-title">Pegawai Berdasarkan Gender</h3>
          <ClientOnly>
            <apexchart type="donut" height="200" :options="genderOptions" :series="widgets.genderChart.series" />
          </ClientOnly>
        </div></div>
      </div>

      <div class="col-12">
        <div class="card">
          <div class="card-header"><h3 class="card-title">5 Pegawai Terbaru</h3></div>
          <div class="table-responsive card-body p-0">
            <table class="table table-vcenter table-striped card-table">
              <thead>
                <tr><th class="w-1">No</th><th>NIP</th><th>Nama</th><th>Tanggal Masuk</th><th>Status</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                <tr v-for="(item, i) in widgets.latestEmployees" :key="item.id">
                  <td class="text-center">{{ i + 1 }}</td>
                  <td>{{ item.nip }}</td>
                  <td>
                    <div class="d-flex align-items-center gap-1">
                      <img :src="photoUrl(item.photo_path)" style="width:32px;height:32px;object-fit:cover" class="rounded-pill" />
                      <span>{{ item.name }}</span>
                    </div>
                  </td>
                  <td>{{ item.joined_at }}</td>
                  <td>{{ item.employment_label }}</td>
                  <td><NuxtLink :to="`/pegawai/${item.nip}`" class="btn btn-primary btn-sm">Detail</NuxtLink></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
