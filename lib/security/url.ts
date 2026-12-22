/**
 * 外部游戏 URL 安全校验。
 * 仅允许 http/https，阻断内网地址、localhost、危险协议、带凭据 URL。
 */
import { lookup } from "node:dns/promises";
import net from "node:net";
import { APP_URL } from "@/lib/config";

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "metadata",
  "metadata.google.internal",
  "instance-data",
]);

const BLOCKED_SUFFIXES = [".local", ".internal", ".localhost", ".home.arpa", ".lan"];

export type UrlCheck = { ok: true; url: URL } | { ok: false; reason: string };

export function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0) return true;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 192 && b === 0) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

export function isPrivateIpv6(ip: string): boolean {
  const value = ip.toLowerCase().split("%")[0];
  if (value === "::1" || value === "::") return true;
  if (value.startsWith("fe80")) return true;
  if (value.startsWith("fc") || value.startsWith("fd")) return true;
  if (value.startsWith("::ffff:")) return isPrivateIpv4(value.replace("::ffff:", ""));
  if (value.startsWith("ff")) return true; // 组播
  return false;
}

export function isPrivateIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) return isPrivateIpv4(ip);
  if (family === 6) return isPrivateIpv6(ip);
  return true;
}

export function checkUrlShape(raw: string): UrlCheck {
  const value = (raw || "").trim();
  if (!value) return { ok: false, reason: "请填写游戏网址" };
  if (value.length > 2048) return { ok: false, reason: "网址过长" };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, reason: "网址格式不正确，需包含 https:// 前缀" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, reason: "仅支持 http/https 协议" };
  }
  if (url.username || url.password) {
    return { ok: false, reason: "网址不能包含用户名或密码" };
  }
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") {
    return { ok: false, reason: "生产环境仅接受 HTTPS 网址" };
  }

  const hostname = url.hostname.toLowerCase();
  if (!hostname) return { ok: false, reason: "网址缺少域名" };
  if (BLOCKED_HOSTNAMES.has(hostname)) return { ok: false, reason: "不允许使用本机或内网地址" };
  if (BLOCKED_SUFFIXES.some((suffix) => hostname.endsWith(suffix))) {
    return { ok: false, reason: "不允许使用内网域名" };
  }
  if (net.isIP(hostname) && isPrivateIp(hostname)) {
    return { ok: false, reason: "不允许使用内网 IP 地址" };
  }

  return { ok: true, url };
}

/** 形状校验 + DNS 解析校验（解析结果不得为内网地址） */
export async function checkExternalUrl(raw: string): Promise<UrlCheck> {
  const shape = checkUrlShape(raw);
  if (!shape.ok) return shape;

  const hostname = shape.url.hostname;
  if (net.isIP(hostname)) return shape;

  try {
    const records = await lookup(hostname, { all: true, verbatim: true });
    if (records.length === 0) return { ok: false, reason: "域名无法解析" };
    if (records.some((record) => isPrivateIp(record.address))) {
      return { ok: false, reason: "域名解析到内网地址，已阻断" };
    }
  } catch {
    return { ok: false, reason: "域名无法解析，请检查网址是否有效" };
  }
  return shape;
}

export type EmbedProbeResult = {
  status: "embeddable" | "blocked" | "error";
  detail: string;
  finalUrl: string;
  httpStatus?: number;
};

const PROBE_TIMEOUT_MS = 9000;
const MAX_REDIRECTS = 3;

function blockedByHeaders(headers: Headers): string | null {
  const xfo = (headers.get("x-frame-options") || "").toLowerCase();
  if (xfo.includes("deny")) return "响应头 X-Frame-Options: DENY 禁止嵌入";
  if (xfo.includes("sameorigin")) return "响应头 X-Frame-Options: SAMEORIGIN 仅允许同源嵌入";
  const csp = (headers.get("content-security-policy") || "").toLowerCase();
  const frameAncestors = csp.match(/frame-ancestors([^;]*)/);
  if (frameAncestors) {
    const value = frameAncestors[1].trim();
    if (value && !value.includes("*") && !value.includes("http:")) {
      return `CSP frame-ancestors 限制为「${value}」`;
    }
  }
  return null;
}

/**
 * 服务端探测可嵌入性。仅用于辅助管理员判断，不代表内容安全。
 */
export async function probeEmbeddability(raw: string): Promise<EmbedProbeResult> {
  let current = raw;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const check = await checkExternalUrl(current);
    if (!check.ok) {
      return { status: "error", detail: check.reason, finalUrl: current };
    }
    let response: Response;
    try {
      response = await fetch(check.url.toString(), {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
        headers: {
          "user-agent": "PlayNestEmbedBot/1.0 (+https://playnest.example/about)",
          accept: "text/html,application/xhtml+xml",
        },
        cache: "no-store",
      });
    } catch {
      return {
        status: "error",
        detail: "请求超时或无法连接，请人工确认该网址是否可访问",
        finalUrl: check.url.toString(),
      };
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        return {
          status: "error",
          detail: `返回 ${response.status} 重定向但缺少 Location`,
          finalUrl: check.url.toString(),
          httpStatus: response.status,
        };
      }
      current = new URL(location, check.url).toString();
      continue;
    }

    const blocked = blockedByHeaders(response.headers);
    if (blocked) {
      // 同源页面（例如平台自己托管的示例游戏）常带 frame-ancestors 'self'，
      // 这类页面在本站 iframe 中可以正常加载，不应判为禁止嵌入。
      const xfo = (response.headers.get("x-frame-options") || "").toUpperCase();
      const csp = (response.headers.get("content-security-policy") || "").toLowerCase();
      const selfHost = new URL(APP_URL).host === check.url.host;
      const forbidsEveryone = /frame-ancestors[^;]*'none'/.test(csp) || xfo === "DENY";
      const allowsSelf = /frame-ancestors[^;]*'self'/.test(csp) || xfo === "SAMEORIGIN";
      if (selfHost && allowsSelf && !forbidsEveryone) {
        return {
          status: "embeddable",
          detail: "同源页面，允许本站 iframe 嵌入（frame-ancestors 'self'）",
          finalUrl: check.url.toString(),
          httpStatus: response.status,
        };
      }
      return {
        status: "blocked",
        detail: blocked,
        finalUrl: check.url.toString(),
        httpStatus: response.status,
      };
    }

    if (response.status >= 400) {
      return {
        status: "error",
        detail: `服务器返回 ${response.status}，可能禁止非浏览器访问`,
        finalUrl: check.url.toString(),
        httpStatus: response.status,
      };
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (contentType && !contentType.includes("html")) {
      return {
        status: "error",
        detail: `内容类型为 ${contentType.split(";")[0]}，可能不是网页游戏`,
        finalUrl: check.url.toString(),
        httpStatus: response.status,
      };
    }

    return {
      status: "embeddable",
      detail: "未发现禁止嵌入的响应头，仍须人工试玩确认",
      finalUrl: check.url.toString(),
      httpStatus: response.status,
    };
  }

  return { status: "error", detail: "重定向次数过多", finalUrl: current };
}

/** 渲染 iframe 前的同步复验（不触发网络） */
export function isPlayableUrl(raw: string) {
  return checkUrlShape(raw).ok;
}
