<template>
  <div>
    <div v-if="formError" class="alert alert-danger">{{ formError }}</div>

    <div class="row g-3">
      <div class="col-lg-6">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Data Diri</h3></div>
          <div class="card-body">
            <div class="row g-4">
              <div class="col-12">
                <div class="row align-items-center">
                  <div class="col-auto text-center">
                    <img :src="photoPreview" alt="" class="foto-ptofil" />
                    <label for="unggah-foto" class="form-label text-primary cursor-pointer d-block">Ubah Foto</label>
                    <input id="unggah-foto" type="file" accept="image/png,image/jpeg,image/jpg" hidden @change="onPhoto" />
                  </div>
                  <div class="col">
                    <div class="mb-3">
                      <label class="form-label">NIP <span class="text-danger">*</span></label>
                      <input v-model.trim="form.nip" type="text" class="form-control" :class="{ 'is-invalid': errors.nip }" />
                      <div class="invalid-feedback">{{ errors.nip }}</div>
                    </div>
                    <div>
                      <label class="form-label">Nama Lengkap <span class="text-danger">*</span></label>
                      <input v-model.trim="form.name" type="text" class="form-control" :class="{ 'is-invalid': errors.name }" />
                      <div class="invalid-feedback">{{ errors.name }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="col-md-6">
                <label class="form-label">Email <span class="text-danger">*</span></label>
                <input v-model.trim="form.email" type="email" class="form-control" :class="{ 'is-invalid': errors.email }" />
                <div class="invalid-feedback">{{ errors.email }}</div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Nomor HP <span class="text-danger">*</span></label>
                <input v-model.trim="form.phone" type="text" class="form-control" placeholder="+6282218458888" :class="{ 'is-invalid': errors.phone }" />
                <div class="invalid-feedback">{{ errors.phone }}</div>
              </div>

              <div class="col-md-5">
                <label class="form-label">Tempat Lahir <span class="text-danger">*</span></label>
                <input v-model.trim="form.birth_place" type="text" class="form-control" />
              </div>
              <div class="col-md-5">
                <label class="form-label">Tanggal Lahir <span class="text-danger">*</span></label>
                <input v-model="form.birth_date" type="date" class="form-control" />
              </div>
              <div class="col-md-2">
                <label class="form-label">Usia</label>
                <input :value="age" type="number" class="form-control" readonly />
              </div>

              <!-- Pendidikan dinamis -->
              <div class="col-12">
                <div class="card">
                  <div class="card-body">
                    <label class="form-label">Pendidikan</label>
                    <table class="table table-borderless align-middle">
                      <thead><tr><th class="py-0">Jenjang</th><th class="py-0">Sekolah/PT</th><th class="py-0">Tahun</th><th></th></tr></thead>
                      <tbody>
                        <tr v-for="(edu, i) in form.educations" :key="i">
                          <td><input v-model.trim="edu.education_level" type="text" class="form-control" placeholder="SD/SMP/SMA/S1" /></td>
                          <td><input v-model.trim="edu.school_name" type="text" class="form-control" /></td>
                          <td><input v-model.number="edu.graduation_year" type="number" class="form-control" /></td>
                          <td><IconXboxXFilled class="text-red cursor-pointer" @click="removeEdu(i)" /></td>
                        </tr>
                      </tbody>
                    </table>
                    <div class="text-center">
                      <button type="button" class="btn btn-primary" @click="addEdu">+ Tambah Data</button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="col-12">
                <label class="form-label">Alamat Lengkap <span class="text-danger">*</span></label>
                <textarea v-model.trim="form.full_address" class="form-control" rows="2"></textarea>
              </div>

              <!-- Kecamatan autocomplete -->
              <div class="col-md-4 position-relative">
                <label class="form-label">Kecamatan <span class="text-danger">*</span></label>
                <input v-model="districtQuery" type="text" class="form-control" placeholder="min 3 huruf" @input="searchDistrict" autocomplete="off" />
                <div v-if="districtSuggestions.length" class="list-group position-absolute w-100 shadow" style="z-index:20">
                  <button v-for="d in districtSuggestions" :key="d.id" type="button" class="list-group-item list-group-item-action" @click="pickDistrict(d)">
                    {{ d.district }} <small class="text-secondary">({{ d.regency }})</small>
                  </button>
                </div>
              </div>
              <div class="col-md-4">
                <label class="form-label">Kabupaten</label>
                <input :value="regencyName" type="text" class="form-control" disabled />
              </div>
              <div class="col-md-4">
                <label class="form-label">Provinsi</label>
                <input :value="provinceName" type="text" class="form-control" disabled />
              </div>

              <div class="col-md-4">
                <div class="form-label">Status Pernikahan</div>
                <label class="form-check">
                  <input v-model="form.marital_status" class="form-check-input" type="radio" value="tidak_kawin" />
                  <span class="form-check-label">Tidak Kawin</span>
                </label>
                <label class="form-check">
                  <input v-model="form.marital_status" class="form-check-input" type="radio" value="kawin" />
                  <span class="form-check-label">Kawin</span>
                </label>
              </div>
              <div class="col-md-4">
                <label class="form-label">Jumlah Anak</label>
                <input v-model.number="form.children_count" type="number" min="0" max="99" class="form-control" />
              </div>
              <div class="col-md-4">
                <label class="form-label">Jarak Rumah-Kantor (km)</label>
                <input v-model.number="form.distance_km" type="number" min="0" max="99" class="form-control" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="col-lg-6">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Data Kepegawaian</h3></div>
          <div class="card-body">
            <div class="row g-4">
              <div class="col-12">
                <label class="form-label">Tanggal Masuk <span class="text-danger">*</span></label>
                <input v-model="form.joined_at" type="date" class="form-control" />
              </div>
              <div class="col-md-6">
                <label class="form-label">Jabatan <span class="text-danger">*</span></label>
                <select v-model.number="form.position_id" class="form-select">
                  <option :value="null" disabled>Pilih jabatan</option>
                  <option v-for="p in positions" :key="p.id" :value="p.id">{{ p.name }}</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Departemen <span class="text-danger">*</span></label>
                <select v-model.number="form.department_id" class="form-select">
                  <option :value="null" disabled>Pilih departemen</option>
                  <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Status Kontrak <span class="text-danger">*</span></label>
                <select v-model="form.employment_type" class="form-select">
                  <option value="pkwtt">PKWTT (Tetap)</option>
                  <option value="pkwt">PKWT (Kontrak)</option>
                  <option value="magang">Magang</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Jenis Kelamin</label>
                <select v-model="form.gender" class="form-select">
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">Status</label>
                <label class="form-check form-switch">
                  <input v-model="form.status" class="form-check-input" type="checkbox" />
                  <span class="form-check-label">{{ form.status ? "Aktif" : "Nonaktif" }}</span>
                </label>
              </div>
            </div>
          </div>
          <div class="card-footer d-flex">
            <div class="d-flex gap-2 ms-auto">
              <button class="btn btn-primary" :disabled="saving" @click="submit">{{ saving ? "Menyimpan..." : "Simpan" }}</button>
              <button class="btn btn-outline-primary" @click="goBack()">Kembali</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { IconXboxXFilled } from "@tabler/icons-vue";

const api = useApi();
const route = useRoute();
const config = useRuntimeConfig();
const { goBack } = useGoBack();

const editId = computed(() => route.params.id || null);

const positions = ref([]);
const departments = ref([]);

const blank = () => ({
  nip: "", name: "", email: "", phone: "", birth_place: "", birth_date: "",
  marital_status: "tidak_kawin", children_count: 0, distance_km: 0, gender: "L",
  full_address: "", district_id: null, joined_at: "", position_id: null,
  department_id: null, employment_type: "pkwt", status: true, educations: [],
});
const form = reactive(blank());
const errors = reactive({});
const formError = ref("");
const saving = ref(false);

const photoFile = ref(null);
const photoPreview = ref("/favicon.png");

const districtQuery = ref("");
const districtSuggestions = ref([]);
const regencyName = ref("");
const provinceName = ref("");

const age = computed(() => {
  if (!form.birth_date) return "";
  const b = new Date(form.birth_date), n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  const m = n.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
  return a;
});

const addEdu = () => form.educations.push({ education_level: "", school_name: "", graduation_year: null });
const removeEdu = (i) => form.educations.splice(i, 1);

const onPhoto = (e) => {
  const f = e.target.files[0];
  if (!f) return;
  photoFile.value = f;
  photoPreview.value = URL.createObjectURL(f);
};

let dTimer = null;
const searchDistrict = () => {
  clearTimeout(dTimer);
  if (districtQuery.value.trim().length < 3) { districtSuggestions.value = []; return; }
  dTimer = setTimeout(async () => {
    districtSuggestions.value = (await api(`/master/districts?q=${encodeURIComponent(districtQuery.value.trim())}`)).data;
  }, 250);
};
const pickDistrict = (d) => {
  form.district_id = d.id;
  districtQuery.value = d.district;
  regencyName.value = d.regency;
  provinceName.value = d.province;
  districtSuggestions.value = [];
};

onMounted(async () => {
  positions.value = (await api("/master/positions")).data;
  departments.value = (await api("/master/departments")).data;

  if (editId.value) {
    const emp = (await api(`/employees/${editId.value}`)).data;
    Object.assign(form, {
      nip: emp.nip, name: emp.name, email: emp.email, phone: emp.phone,
      birth_place: emp.birth_place, birth_date: emp.birth_date,
      marital_status: emp.marital_status || "tidak_kawin", children_count: emp.children_count,
      distance_km: Number(emp.distance_km), gender: emp.gender || "L",
      full_address: emp.full_address, district_id: emp.district_id, joined_at: emp.joined_at,
      position_id: emp.position_id, department_id: emp.department_id,
      employment_type: emp.employment_type, status: emp.status === "active",
      educations: emp.educations.map((e) => ({ education_level: e.education_level, school_name: e.school_name, graduation_year: e.graduation_year })),
    });
    districtQuery.value = emp.district_name || "";
    regencyName.value = emp.regency_name || "";
    provinceName.value = emp.province_name || "";
    if (emp.photo_path) photoPreview.value = config.public.apiBase.replace(/\/api$/, "") + emp.photo_path;
  }
});

const submit = async () => {
  saving.value = true; formError.value = "";
  Object.keys(errors).forEach((k) => delete errors[k]);

  const fd = new FormData();
  const fields = ["nip","name","email","phone","birth_place","birth_date","marital_status",
    "children_count","distance_km","gender","full_address","district_id","joined_at",
    "position_id","department_id","employment_type"];
  fields.forEach((k) => { if (form[k] !== null && form[k] !== undefined) fd.append(k, form[k]); });
  fd.append("status", form.status ? "active" : "inactive");
  fd.append("educations", JSON.stringify(form.educations.filter((e) => e.education_level || e.school_name)));
  if (photoFile.value) fd.append("photo", photoFile.value);

  try {
    if (editId.value) await api(`/employees/${editId.value}`, { method: "PUT", body: fd });
    else await api("/employees", { method: "POST", body: fd });
    await navigateTo("/pegawai");
  } catch (e) {
    if (e.data?.errors) Object.assign(errors, e.data.errors);
    formError.value = e.data?.message || "Gagal menyimpan data pegawai";
  } finally {
    saving.value = false;
  }
};
</script>

<style scoped>
.foto-ptofil { width: 100px; height: 100px; border-radius: 50%; object-fit: cover; }
</style>
