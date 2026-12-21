import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/config";

// 运行时读取 APP_URL，避免构建环境缺少变量时写入 localhost
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/api/", "/games?q=", "/favorites"],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  };
}
