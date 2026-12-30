export interface Project {
  /** GitHub 仓库名 */
  name: string;
  /** 一句话介绍 */
  description: string;
  /** 技术栈或主题标签 */
  tags: string[];
  /** GitHub 仓库地址 */
  url: string;
  /** 项目主页（可选） */
  homepage?: string;
  /** GitHub Star 数，更新于 2026-12 */
  stars?: number;
  /** 开始维护的年份 */
  year: number;
  /** 是否仍在持续更新 */
  active?: boolean;
}

export const githubProfile = "https://github.com/iamStephenFang";

// 按展示顺序排列：优先展示正在更新的项目与有代表性的作品。
export const projects: Project[] = [
  {
    name: "RetroLiveApp",
    description:
      "让 iOS 6 到 iOS 8 时代的旧 iPhone 也能拍 Live Photo。旧设备拍摄照片与快门前后的一段动态片段，通过局域网传到新 iPhone，合成为系统 Live Photo。",
    tags: ["iOS", "Objective-C", "SwiftUI", "Live Photo"],
    url: "https://github.com/iamStephenFang/RetroLiveApp",
    homepage: "https://retrolive.pages.dev",
    year: 2026,
    active: true,
  },
  {
    name: "WhatsNewInUIKit",
    description:
      "复刻 WWDC22 与 WWDC23「What's New in UIKit」里的新特性，每一项都配了可运行的示例，方便对照学习。",
    tags: ["iOS", "Swift", "UIKit", "WWDC"],
    url: "https://github.com/iamStephenFang/WhatsNewInUIKit",
    stars: 9,
    year: 2023,
  },
  {
    name: "KnowledgeGraph",
    description:
      "WWDC21 Swift Student Challenge 入选作品。一本交互式 Swift Playground，带读者从零理解知识图谱要解决的问题、构建方式与实际用途。",
    tags: ["Swift Playground", "知识图谱", "WWDC21"],
    url: "https://github.com/iamStephenFang/KnowledgeGraph",
    stars: 3,
    year: 2021,
  },
  {
    name: "SFTintedIconPicker",
    description:
      "仿快捷指令风格的 SF Symbol 选择器，支持搜索、渐变色与系统取色器，可通过 Swift Package Manager 或 CocoaPods 接入。",
    tags: ["iOS", "Swift", "SF Symbols", "开源库"],
    url: "https://github.com/iamStephenFang/SFTintedIconPicker",
    stars: 4,
    year: 2022,
  },
  {
    name: "LyricMap",
    description:
      "为 M.A.I.C 2023（香港）准备的原型：以歌词丈量城市，在地图上发现身边的歌词与地点。",
    tags: ["iOS", "SwiftUI", "地图", "原型"],
    url: "https://github.com/iamStephenFang/LyricMap",
    stars: 1,
    year: 2023,
  },
  {
    name: "react-native-heart-rate-monitor",
    description:
      "为香港理工大学康复治疗科学系制作的心率监测演示应用，用 React Native 同时支持 iOS 与 Android。",
    tags: ["React Native", "iOS", "Android", "心率监测"],
    url: "https://github.com/iamStephenFang/react-native-heart-rate-monitor",
    stars: 6,
    year: 2023,
  },
  {
    name: "bitbar-EmojiWeather",
    description:
      "一个 BitBar 天气插件，用 Emoji 在 macOS 菜单栏里显示实时天气。",
    tags: ["JavaScript", "BitBar", "macOS"],
    url: "https://github.com/iamStephenFang/bitbar-EmojiWeather",
    stars: 1,
    year: 2020,
  },
  {
    name: "stephenfang.github.io",
    description:
      "你正在看的这个博客。用 Astro 与 Tailwind CSS 搭建，记录文章、摄影和一些长期项目，也是我的第一个产品。",
    tags: ["Astro", "TypeScript", "Tailwind CSS"],
    url: "https://github.com/iamStephenFang/stephenfang.github.io",
    stars: 2,
    year: 2020,
  },
];
