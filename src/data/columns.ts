export interface Column {
  /** 对应文章 frontmatter 中 tags 里的标签名 */
  tag: string;
  /** 显示在首页专栏区块和专栏标签页的简介 */
  description: string;
}

/**
 * 首页展示的专栏。文章通过 tags 里的专栏名归入对应专栏，
 * 没有文章的专栏不会出现在首页。
 */
export const columns: Column[] = [
  {
    tag: "代码背后",
    description: "聊聊一款软件是如何诞生的，又是如何一步步长成今天熟悉的样子。",
  },
];
