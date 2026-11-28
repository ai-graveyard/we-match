import "server-only";
import { headers } from "next/headers";
import { DEMO_BASE_URL } from "@/lib/brand";

// 优先使用固定配置，再从反向代理或 Host 推导当前站点地址。
export async function siteOrigin(): Promise<string> {
  const configured = normalizedOrigin(process.env.SITE_ORIGIN);
  if (configured) return configured;

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return DEMO_BASE_URL;
  const rawProto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.")
      ? "http"
      : "https");
  return normalizedOrigin(`${rawProto}://${host}`) ?? DEMO_BASE_URL;
}

function normalizedOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password) return null;
    return url.origin;
  } catch {
    return null;
  }
}
