<template>
  <div class="card">
    <div class="card-header">
      <div class="d-flex gap-2 ms-auto">
        <select v-model.number="year" class="form-select" style="width: 180px" @change="refresh">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>
    <div class="table-responsive card-body p-0">
      <table class="table table-vcenter">
        <thead>
          <tr>
            <th width="5">No</th>
            <th>Nama Bulan</th>
            <th class="text-center">Total Penerima</th>
            <th class="text-end">Total Tunjangan Transport</th>
            <th class="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="pending"><td colspan="5" class="text-center text-secondary py-3">Memuat...</td></tr>
          <tr v-for="(item, index) in months" :key="item.period_month">
            <td class="text-center">{{ index + 1 }}</td>
            <td>{{ item.month_name }}</td>
            <td class="text-center">{{ item.calculated ? item.total_recipients : "-" }}</td>
            <td class="text-end">{{ item.calculated ? formatRupiah(item.total_amount) : "-" }}</td>
            <td class="text-center">
              <NuxtLink :to="`/tunjangan/transport/detail/${year}-${item.period_month}`" class="btn btn-sm" :class="item.calculated ? 'btn-primary' : 'btn-outline-primary'">
                {{ item.calculated ? "Detail" : "Hitung" }}
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Tunjangan Transport" });
useSeoMeta({ title: "Tunjangan Transport" });

import { formatRupiah } from "~/utils/formatRupiah.js";

const api = useApi();
const now = new Date();
const year = ref(now.getFullYear());
const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i);

const MONTH_NAMES = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];

const { data, pending, refresh } = await useAsyncData(
  "transport-periods",
  () => api(`/transport/periods?year=${year.value}`).then((r) => r.data)
);

// Always show all 12 months; merge in any periods already calculated so the
// user can open and "Hitung" a month that has no data yet.
const months = computed(() => {
  const existing = data.value?.rows || [];
  return MONTH_NAMES.map((name, i) => {
    const found = existing.find((r) => r.period_month === i + 1);
    return found
      ? { ...found, month_name: name, calculated: found.status !== "draft" }
      : { period_month: i + 1, month_name: name, total_recipients: 0, total_amount: 0, calculated: false };
  });
});
</script>
