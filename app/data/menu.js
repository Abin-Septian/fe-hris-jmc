import {
  IconLayoutDashboardFilled,
  IconUserFilled,
  IconDatabaseFilled,
  IconUsers,
  IconHistory,
  IconCalendarTime,
} from "@tabler/icons-vue";

// `module` maps each menu entry to a backend RBAC module code so the sidebar
// can hide what the logged-in role cannot access.
export const menuItems = [
  {
    title: "Dashboard",
    icon: IconLayoutDashboardFilled,
    to: "/",
    module: "dashboard",
  },
  {
    title: "Data Pegawai",
    icon: IconUserFilled,
    to: "/pegawai",
    module: "employee",
  },
  {
    title: "Presensi",
    icon: IconCalendarTime,
    to: "/presensi",
    module: "attendance",
  },
  {
    title: "Tunjangan",
    icon: IconDatabaseFilled,
    children: [
      {
        title: "Setting Tunjangan Transport",
        to: "/tunjangan/setting",
        module: "transport_setting",
      },
      {
        title: "Tunjangan Transport",
        to: "/tunjangan/transport",
        module: "transport_allowance",
      },
    ],
  },
  {
    title: "Manajemen User",
    icon: IconUsers,
    children: [
      {
        title: "Manajemen Role",
        to: "/user/role",
        module: "role",
      },
      {
        title: "Manajemen User",
        to: "/user/manage",
        module: "user",
      },
    ],
  },
  {
    title: "Log Aktifitas",
    icon: IconHistory,
    to: "/log",
    module: "log",
  },
];
