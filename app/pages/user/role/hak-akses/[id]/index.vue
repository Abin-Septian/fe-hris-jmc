<template>
  <div>
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3">
          <div class="col-md-4 col-lg-3">
            <label class="form-label">Nama Role</label>
            <input type="text" class="form-control" :value="role?.name" readonly disabled />
          </div>
          <div class="col-md-8 col-lg-6">
            <label class="form-label">Deskripsi</label>
            <textarea class="form-control" rows="1" readonly disabled>{{ role?.description }}</textarea>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="table-responsive card-body p-0">
        <table class="table table-vcenter">
          <thead>
            <tr>
              <th width="5">No</th>
              <th @click="toggleSort" style="cursor:pointer">
                Modul/Fitur <span class="text-secondary">{{ sortDir === "asc" ? "▲" : "▼" }}</span>
              </th>
              <th class="text-center">Akses</th>
              <th class="text-center">Create</th>
              <th>Read</th>
              <th>Update</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in sortedPermissions" :key="item.moduleCode">
              <td class="text-center">{{ index + 1 }}</td>
              <td>{{ item.module }}</td>
              <td class="text-center">
                <IconCircleCheckFilled v-if="item.access" class="text-green" />
                <IconXboxXFilled v-else class="text-red" />
              </td>
              <td class="text-center">
                <IconCircleCheckFilled v-if="item.create" class="text-green" />
                <IconXboxXFilled v-else class="text-red" />
              </td>
              <td>{{ item.read }}</td>
              <td>{{ item.update }}</td>
              <td>{{ item.delete }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Hak Akses" });
useSeoMeta({ title: "Hak Akses" });

import { IconCircleCheckFilled, IconXboxXFilled } from "@tabler/icons-vue";

const route = useRoute();
const api = useApi();

const { data: role } = await useAsyncData(`role-${route.params.id}`, () =>
  api(`/roles/${route.params.id}`).then((r) => r.data)
);

const sortDir = ref("asc");
const toggleSort = () => (sortDir.value = sortDir.value === "asc" ? "desc" : "asc");

const sortedPermissions = computed(() => {
  const list = [...(role.value?.permissions || [])];
  list.sort((a, b) =>
    sortDir.value === "asc" ? a.module.localeCompare(b.module) : b.module.localeCompare(a.module)
  );
  return list;
});
</script>
