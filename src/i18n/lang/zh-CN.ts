import type { UIStrings } from "../types";

export default {
  nav: {
    home: "首页",
    posts: "文章",
    projects: "项目",
    tags: "标签",
    gallery: "摄影",
    about: "关于",
    archives: "归档",
    search: "搜索",
  },
  post: {
    publishedAt: "发布于",
    updatedAt: "更新于",
    sharePostIntro: "分享这篇文章：",
    sharePostOn: "分享到 {{platform}}",
    sharePostViaEmail: "通过邮件分享这篇文章",
    tagLabel: "标签",
    backToTop: "回到顶部",
    tableOfContents: "目录",
    goBack: "返回",
    editPage: "编辑页面",
    previousPost: "上一篇",
    nextPost: "下一篇",
  },
  pagination: {
    prev: "上一页",
    next: "下一页",
    page: "第",
  },
  home: {
    socialLinks: "社交链接",
    featured: "精选文章",
    recentPosts: "最新文章",
    allPosts: "全部文章",
  },
  footer: {
    copyright: "版权所有",
    allRightsReserved: "保留所有权利。",
  },
  pages: {
    tagTitle: "标签",
    tagDesc: "所有包含该标签的文章",

    tagsTitle: "标签",
    tagsDesc:
      "文章中使用过的所有标签，按文章数量从多到少排列。共 {{tags}} 个标签，{{posts}} 篇文章。",
    tagAriaLabel: "{{tag}}，{{count}} 篇文章",
    tagsFrequent: "常写的话题",
    tagsMore: "其他话题",

    postsTitle: "文章",
    postsDesc: "我发布过的所有文章。",

    projectsTitle: "项目",
    projectsDesc: "我做过的一些开源项目与小作品。",
    projectsActive: "持续更新",
    projectsHomepage: "项目主页",
    projectsStars: "{{count}} 个 Star",
    projectsAll: "在 GitHub 查看全部项目",

    archivesTitle: "归档",
    archivesDesc: "按时间归档的所有文章。",

    searchTitle: "搜索",
    searchDesc: "搜索站内文章……",
  },
  a11y: {
    skipToContent: "跳到正文",
    skipTableOfContents: "跳过目录",
    openMenu: "打开菜单",
    closeMenu: "关闭菜单",
    toggleTheme: "切换主题",
    searchPlaceholder: "搜索文章……",
    noResults: "没有找到结果",
    goToPreviousPage: "前往上一页",
    goToNextPage: "前往下一页",
  },
  notFound: {
    title: "404 未找到",
    message: "页面未找到",
    goHome: "返回首页",
  },
} satisfies UIStrings;
