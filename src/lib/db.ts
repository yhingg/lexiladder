import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { promises as fs } from "fs";
import path from "path";
import { createClient } from "./supabase/server";
import { isAllowedEmail, SUPABASE_URL } from "./supabase/config";

/** Local-only mode: no Supabase configured and not a production build. Data goes to .data/db.json. */
export const LOCAL_MODE = !SUPABASE_URL && process.env.NODE_ENV !== "production";

export interface Store {
  email: string;
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  list<T>(prefix: string): Promise<{ key: string; value: T }[]>;
}

const LOCAL_FILE = path.join(process.cwd(), ".data", "db.json");

async function readLocal(): Promise<Record<string, unknown>> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8"));
  } catch {
    return {};
  }
}

function localStore(): Store {
  return {
    email: "local@dev",
    async get<T>(key: string) {
      return ((await readLocal())[key] as T) ?? null;
    },
    async set<T>(key: string, value: T) {
      const all = await readLocal();
      all[key] = value;
      await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
      await fs.writeFile(LOCAL_FILE, JSON.stringify(all, null, 2));
    },
    async list<T>(prefix: string) {
      const all = await readLocal();
      return Object.entries(all)
        .filter(([k]) => k.startsWith(prefix))
        .map(([key, value]) => ({ key, value: value as T }));
    },
  };
}

/** Returns the signed-in owner's data store, or redirects to /login. Memoised per request. */
export const getStore = cache(async (): Promise<Store> => {
  if (LOCAL_MODE) return localStore();

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user || !isAllowedEmail(user.email)) redirect("/login");

  return {
    email: user.email!,
    async get<T>(key: string) {
      const { data, error } = await supabase
        .from("kv")
        .select("value")
        .eq("user_id", user.id)
        .eq("key", key)
        .maybeSingle();
      if (error) throw new Error(`DB read failed (${key}): ${error.message}`);
      return (data?.value as T) ?? null;
    },
    async set<T>(key: string, value: T) {
      const { error } = await supabase
        .from("kv")
        .upsert({ user_id: user.id, key, value, updated_at: new Date().toISOString() });
      if (error) throw new Error(`DB write failed (${key}): ${error.message}`);
    },
    async list<T>(prefix: string) {
      const { data, error } = await supabase
        .from("kv")
        .select("key, value")
        .eq("user_id", user.id)
        .like("key", `${prefix}%`);
      if (error) throw new Error(`DB list failed (${prefix}): ${error.message}`);
      return (data ?? []).map((r) => ({ key: r.key as string, value: r.value as T }));
    },
  };
});
