// IndexNow 主动推送：把站点所有可收录 URL 提交给 Bing / Yandex / Seznam 等引擎
// 用法：node scripts/indexnow.mjs [https://your-domain] [额外URL...]
import fs from "node:fs";
import path from "node:path";

const SITE_URL = (process.argv[2] || process.env.SITE_URL || "https://playnest.traesite.cn").replace(
  /\/+$/,
  "",
);

function readKey() {
  const dir = path.join(process.cwd(), "public");
  const file = fs.readdirSync(dir).find((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (!file) throw new Error("未找到 public/<32位十六进制>.txt 形式的 IndexNow 密钥文件");
  const key = file.replace(/\.txt$/, "");
  const content = fs.readFileSync(path.join(dir, file), "utf8").trim();
  if (content !== key) throw new Error("密钥文件内容与文件名不一致");
  return key;
}

async function collectUrls() {
  const extra = process.argv.slice(3);
  try {
    const response = await fetch(`${SITE_URL}/sitemap.xml`, {
      headers: { "user-agent": "PlayNestIndexNow/1.0" },
    });
    if (!response.ok) throw new Error(`sitemap 返回 ${response.status}`);
    const xml = await response.text();
    const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => match[1].trim());
    return Array.from(new Set([...urls, ...extra]));
  } catch (error) {
    console.warn(`[indexnow] 读取 sitemap 失败：${error.message}，仅提交首页与传入 URL`);
    return Array.from(new Set([`${SITE_URL}/`, ...extra]));
  }
}

const key = readKey();
const urlList = await collectUrls();
const host = new URL(SITE_URL).host;

const payload = {
  host,
  key,
  keyLocation: `${SITE_URL}/${key}.txt`,
  urlList: urlList.slice(0, 10000),
};

console.log(`[indexnow] 目标：${host}`);
console.log(`[indexnow] 密钥：${key}`);
console.log(`[indexnow] 提交 ${payload.urlList.length} 条 URL`);

const endpoints = ["https://api.indexnow.org/indexnow", "https://www.bing.com/indexnow"];

for (const endpoint of endpoints) {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const body = (await response.text()).slice(0, 200);
    console.log(`[indexnow] ${endpoint} → HTTP ${response.status} ${body}`);
  } catch (error) {
    console.error(`[indexnow] ${endpoint} 失败：${error.message}`);
  }
}
