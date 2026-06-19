<template>
  <div class="card">
    <div class="card-header">
      <div class="d-flex gap-2 ms-auto">
        <div class="input-group">
          <input v-model.trim="search" type="text" class="form-control" placeholder="Cari Data ..." />
          <button class="btn" type="button"><IconSearch stroke="{2}" /></button>
        </div>
      </div>
    </div>
    <div class="table-responsive card-body p-0">
      <table class="table table-vcenter">
        <thead>
          <tr>
            <th width="5">No</th>
            <th>Role</th>
            <th>Deskripsi</th>
            <th class="text-center">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="pending"><td colspan="4" class="text-center text-secondary py-3">Memuat...</td></tr>
          <tr v-for="(item, index) in filtered" :key="item.id">
            <td class="text-center">{{ index + 1 }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.description }}</td>
            <td class="text-center">
              <NuxtLink :to="`/user/role/hak-akses/${item.id}`" class="btn btn-sm btn-primary">Hak Akses</NuxtLink>
            </td>
          </tr>
          <tr v-if="!pending && !filtered.length"><td colspan="4" class="text-center text-secondary py-3">Tidak ada data</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Manajemen Role" });
useSeoMeta({ title: "Manajemen Role" });

import { IconSearch } from "@tabler/icons-vue";

const api = useApi();
const search = ref("");

const { data: roles, pending } = await useAsyncData("roles", () =>
  api("/roles").then((r) => r.data)
);

const filtered = computed(() => {
  const list = roles.value || [];
  if (!search.value) return list;
  const q = search.value.toLowerCase();
  return list.filter(
    (r) => r.name.toLowerCase().includes(q) || (r.description || "").toLowerCase().includes(q)
  );
});
</script>
