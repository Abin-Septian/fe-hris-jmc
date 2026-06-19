<template>
  <div class="card">
    <div class="card-header">
      <div class="ms-auto">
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
            <th width="5">No</th>
            <th>Nama User</th>
            <th>Modul</th>
            <th>Aksi</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="pending"><td colspan="5" class="text-center text-secondary py-3">Memuat...</td></tr>
          <tr v-for="(item, index) in rows" :key="item.id">
            <td class="text-center">{{ (page - 1) * perPage + index + 1 }}</td>
            <td>{{ item.user_name || "-" }}</td>
            <td>{{ item.module_code }}</td>
            <td>{{ item.action }}{{ item.description ? " - " + item.description : "" }}</td>
            <td>{{ formatDateTimeID(item.created_at) }}</td>
          </tr>
          <tr v-if="!pending && !rows.length"><td colspan="5" class="text-center text-secondary py-3">Tidak ada data</td></tr>
        </tbody>
      </table>
    </div>
    <div class="card-footer d-flex align-items-center">
      <p class="m-0 text-secondary">Total {{ meta.total }} entri</p>
      <ul class="pagination ms-auto m-0">
        <li class="page-item" :class="{ disabled: page <= 1 }"><a class="page-link" href="#" @click.prevent="go(page - 1)">prev</a></li>
        <li class="page-item active"><span class="page-link">{{ page }} / {{ meta.totalPages || 1 }}</span></li>
        <li class="page-item" :class="{ disabled: page >= (meta.totalPages || 1) }"><a class="page-link" href="#" @click.prevent="go(page + 1)">next</a></li>
      </ul>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Log Aktifitas" });
useSeoMeta({ title: "Log Aktifitas" });

import { IconSearch } from "@tabler/icons-vue";
import { formatDateTimeID } from "~/utils/formatDate.js";

const api = useApi();
const search = ref("");
const page = ref(1);
const perPage = 15;

const { data, pending, refresh } = await useAsyncData(
  "logs",
  () => api(`/logs?page=${page.value}&perPage=${perPage}&search=${encodeURIComponent(search.value)}`),
  { watch: [page] }
);

const rows = computed(() => data.value?.data || []);
const meta = computed(() => data.value?.meta || { total: 0, totalPages: 1 });

const reload = () => { page.value = 1; refresh(); };
const go = (p) => { if (p >= 1 && p <= (meta.value.totalPages || 1)) page.value = p; };
</script>
