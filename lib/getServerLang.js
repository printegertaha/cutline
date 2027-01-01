import { cookies } from "next/headers";

export async function getServerLang() {
  try {
    const store = await cookies();
    return store.get("cutline_lang")?.value === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}
