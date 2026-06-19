<template>
  <div v-if="pending" class="text-secondary">Memuat...</div>
  <div v-else-if="!emp" class="alert alert-danger">Pegawai tidak ditemukan</div>
  <div v-else class="row g-3">
    <div class="col-lg-6">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Data Diri</h3></div>
        <div class="card-body">
          <div class="row g-4">
            <div class="col-12">
              <div class="row align-items-center">
                <div class="col-auto">
                  <img :src="photoUrl" alt="" class="foto-ptofil" />
                </div>
                <div class="col">
                  <div class="datagrid-item mb-4">
                    <div class="datagrid-title">NIP</div>
                    <div class="datagrid-content">{{ emp.nip }}</div>
                  </div>
                  <div class="datagrid-item">
                    <div class="datagrid-title">Nama Lengkap</div>
                    <div class="datagrid-content">{{ emp.name }}</div>
                  </div>
                </div>
              </div>
            </div>
            <Field label="Email" :value="emp.email" col="6" />
            <Field label="Nomor HP" :value="emp.phone" col="6" />
            <Field label="Tempat Lahir" :value="emp.birth_place" col="6" />
            <Field label="Tanggal Lahir" :value="emp.birth_date" col="6" />
            <Field label="Usia" :value="emp.age ? emp.age + ' tahun' : '-'" col="6" />
            <div class="col-md-6">
              <div class="datagrid-item">
                <div class="datagrid-title">Pendidikan</div>
                <div v-for="e in emp.educations" :key="e.id" class="datagrid-content">
                  {{ e.education_level }} / {{ e.school_name }} / {{ e.graduation_year || "-" }}
                </div>
                <div v-if="!emp.educations.length" class="datagrid-content">-</div>
              </div>
            </div>
            <Field label="Alamat Lengkap" :value="emp.full_address" col="12" />
            <Field label="Kecamatan" :value="emp.district_name" col="4" />
            <Field label="Kabupaten" :value="emp.regency_name" col="4" />
            <Field label="Provinsi" :value="emp.province_name" col="4" />
            <Field label="Status Pernikahan" :value="emp.marital_status === 'kawin' ? 'Kawin' : 'Tidak Kawin'" col="6" />
            <Field label="Jumlah Anak" :value="emp.children_count" col="6" />
          </div>
        </div>
      </div>
    </div>
    <div class="col-lg-6">
      <div class="card">
        <div class="card-header"><h3 class="card-title">Data Kepegawaian</h3></div>
        <div class="card-body">
          <div class="row g-4">
            <Field label="Tanggal Masuk" :value="emp.joined_at" col="12" />
            <Field label="Jabatan" :value="emp.position_name" col="6" />
            <Field label="Departemen" :value="emp.department_name" col="6" />
            <Field label="Status Kontrak" :value="emp.employment_label" col="6" />
            <Field label="Jarak ke Kantor" :value="emp.distance_km + ' km'" col="6" />
            <Field label="Status" :value="emp.status === 'active' ? 'Aktif' : 'Nonaktif'" col="6" />
          </div>
        </div>
        <div class="card-footer d-flex">
          <div class="ms-auto">
            <button class="btn btn-outline-primary" @click="goBack()">Kembali</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({ title: "Detail Pegawai" });
useSeoMeta({ title: "Detail Pegawai" });

import { h } from "vue";

// Tiny inline display-field component.
const Field = (props) =>
  h("div", { class: `col-md-${props.col}` }, [
    h("div", { class: "datagrid-item" }, [
      h("div", { class: "datagrid-title" }, props.label),
      h("div", { class: "datagrid-content" }, String(props.value ?? "-")),
    ]),
  ]);
Field.props = ["label", "value", "col"];

const route = useRoute();
const api = useApi();
const config = useRuntimeConfig();
const { goBack } = useGoBack();

const { data: emp, pending } = await useAsyncData(
  `pegawai-${route.params.nipp}`,
  () => api(`/employees/nip/${route.params.nipp}`).then((r) => r.data).catch(() => null)
);

const photoUrl = computed(() =>
  emp.value?.photo_path
    ? config.public.apiBase.replace(/\/api$/, "") + emp.value.photo_path
    : "/favicon.png"
);
</script>

<style scoped>
.foto-ptofil { width: 100px; height: 100px; border-radius: 50%; object-fit: cover; }
</style>
