/** 基础敏感词过滤（首版轻量方案，命中后替换为 *） */
const SENSITIVE_WORDS = [
  "赌博",
  "博彩",
  "代开发票",
  "色情",
  "裸聊",
  "办证",
  "加微信",
  "加QQ",
  "刷单",
  "私服",
  "外挂",
  "枪手",
  "复仇",
];

export function filterContent(input: string) {
  let output = input;
  let hits = 0;
  for (const word of SENSITIVE_WORDS) {
    if (output.includes(word)) {
      hits += 1;
      output = output.split(word).join("*".repeat(word.length));
    }
  }
  return { text: output, hits };
}

/** 防 XSS：所有用户文本统一按纯文本转义输出，此处额外剔除控制字符 */
export function sanitizeText(input: string) {
  return input
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
}

export function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
