import { describe, expect, it } from "vitest";
import {
  checkUrlShape,
  isPrivateIp,
  isPrivateIpv4,
  isPrivateIpv6,
  isPlayableUrl,
} from "@/lib/security/url";

describe("内网地址判定", () => {
  it("识别内网 IPv4", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.9", "192.168.1.1", "169.254.1.1", "0.0.0.0"]) {
      expect(isPrivateIpv4(ip), ip).toBe(true);
    }
    expect(isPrivateIpv4("8.8.8.8")).toBe(false);
    expect(isPrivateIpv4("1.1.1.1")).toBe(false);
  });

  it("识别内网 IPv6", () => {
    expect(isPrivateIpv6("::1")).toBe(true);
    expect(isPrivateIpv6("fd00::1")).toBe(true);
    expect(isPrivateIpv6("::ffff:10.0.0.1")).toBe(true);
    expect(isPrivateIpv6("2001:4860:4860::8888")).toBe(false);
  });

  it("非 IP 视为不安全", () => {
    expect(isPrivateIp("not-an-ip")).toBe(true);
  });
});

describe("URL 安全校验", () => {
  it("允许公网 HTTPS", () => {
    const result = checkUrlShape("https://example.com/game");
    expect(result.ok).toBe(true);
  });

  it("阻断危险协议", () => {
    for (const url of ["javascript:alert(1)", "file:///etc/passwd", "ftp://example.com/a", "data:text/html,1"]) {
      expect(checkUrlShape(url).ok, url).toBe(false);
    }
  });

  it("阻断本机与内网", () => {
    for (const url of [
      "https://localhost:3000",
      "https://127.0.0.1",
      "https://192.168.0.10/game",
      "https://10.0.0.5/game",
      "https://metadata.google.internal/",
      "https://game.local/",
    ]) {
      expect(checkUrlShape(url).ok, url).toBe(false);
    }
  });

  it("阻断凭据 URL", () => {
    expect(checkUrlShape("https://user:pass@example.com/").ok).toBe(false);
  });

  it("拒绝空值与超长值", () => {
    expect(checkUrlShape("").ok).toBe(false);
    expect(checkUrlShape(`https://example.com/${"a".repeat(2100)}`).ok).toBe(false);
  });

  it("生产环境要求 HTTPS", () => {
    const env = process.env as Record<string, string | undefined>;
    const previous = env.NODE_ENV;
    env.NODE_ENV = "production";
    expect(checkUrlShape("http://example.com/game").ok).toBe(false);
    expect(checkUrlShape("https://example.com/game").ok).toBe(true);
    env.NODE_ENV = previous;
  });

  it("isPlayableUrl 与 checkUrlShape 一致", () => {
    expect(isPlayableUrl("https://example.com")).toBe(true);
    expect(isPlayableUrl("https://127.0.0.1")).toBe(false);
  });
});
