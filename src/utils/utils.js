export const vaultInfoItems = [
  {
    name: "FF_HUD_CODE",
    data: `${"#" + (import.meta.env.VITE_FF_HUD_CODE || "COMING_SOON")}`,
  },
  {
    name: "FF_UID_CODE",
    data: import.meta.env.VITE_FF_UID_CODE || "COMING_SOON",
  },
  {
    name: "Emrift",
    data: import.meta.env.VITE_EMRIFT_URL || "https://emrift.vercel.app",
  },
  {
    name: "Emrift_Admin",
    data: import.meta.env.VITE_EMRIFT_ADMIN_URL || "https://emriftadmin.vercel.app",
  },
  {
    name: "BGMI_HUD_CODE",
    data: "#" + (import.meta.env.VITE_BGMI_HUD_CODE || "COMING_SOON"),
  },
  {
    name: "BGMI_UID_CODE",
    data: import.meta.env.VITE_BGMI_UID_CODE || "COMING_SOON",
  },
];

export const VAULT_PASSWORD = import.meta.env.VITE_PRIVATE_VAULT_PASSWORD || "";

export default vaultInfoItems;
