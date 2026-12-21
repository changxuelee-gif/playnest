export const GAME_STATUS_LABEL: Record<string, string> = {
  draft: "草稿",
  pending: "待审核",
  rejected: "已驳回",
  approved: "已上架",
  removed: "已下架",
};

export const EMBED_STATUS_LABEL: Record<string, string> = {
  unknown: "未检测",
  embeddable: "允许嵌入",
  blocked: "禁止嵌入",
  error: "检测异常",
};

export const REPORT_STATUS_LABEL: Record<string, string> = {
  open: "待处理",
  resolved: "已处理",
  dismissed: "已忽略",
};

export const REPORT_REASONS = [
  "含违规或违法内容",
  "侵犯版权或商标",
  "无法正常游玩",
  "含恶意或诱导代码",
  "重复或垃圾投稿",
  "其他问题",
];

export const IFRAME_SANDBOX =
  "allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-fullscreen";

export const PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "latest", label: "最新上架" },
  { value: "popular", label: "最多游玩" },
  { value: "rating", label: "评分最多" },
] as const;
