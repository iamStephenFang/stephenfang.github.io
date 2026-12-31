---
title: curl：一个查询汇率的小程序，连接起整个互联网
pubDatetime: 2026-12-22T00:58:07+08:00
categories:
  - 技术
tags:
  - curl
  - 开源
  - 科技史
  - 互联网
  - AI
  - 代码背后
copyright: true
featured: true
ogImage: https://image.stephenfang.me/Curl/cover.png
description: 从 1996 年 IRC 聊天机器人为了查询汇率而找来的一百多行代码，到如今约 300 亿个软件安装实例包含 libcurl，这篇文章沿着 Daniel Stenberg 的回忆、早期源码和发布记录，梳理 curl 与 libcurl 如何一步步成为互联网基础设施，也谈到 AI 时代的漏洞报告危机和用 Rust 重写的争论。
---

「代码背后」是我在这个博客开设的一个新专栏，想聊聊一款软件是如何诞生的，又是如何一步步长成今天熟悉的样子。第一篇文章的主角是 `curl`——几乎每台电脑、每部手机里都藏着它的影子，但大多数人从未在终端之外听过它的名字。

写这篇文章时，我翻看了 curl 的官方历史资料、早期源码，以及 Daniel Stenberg 本人的回忆与访谈。从 1996 年一个 IRC 聊天机器人为了回答汇率问题而找来的一百多行代码，到如今约有 300 亿个软件安装实例包含 `libcurl`，中间并没有什么戏剧性的转折，更多是一连串在具体约束下做出的务实选择。下面就把这段历史从头讲一遍。

## 2026 年的漏洞报告难题

2026 年 7 月，网络传输工具 `curl` 突然按下了暂停键：整整一个月，不再接收新的安全漏洞报告。

这个决定并非突然做出，事情得从 2025 年说起。随着 AI 工具被越来越多人拿来批量扫描代码，大量 AI 生成的漏洞报告开始涌入 curl。不少漏洞报告附有代码片段和详细分析，看起来颇有说服力，维护者仔细排查后才发现问题并不存在。真实漏洞的确认率从以往的 15% 以上下跌至不足 5%。

2026 年 1 月 31 日，运行了近七年的 [`curl` 漏洞赏金计划](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)正式关闭，报告渠道也转到了 GitHub。

![Daniel 于 2026 年 1 月 26 日发布的漏洞赏金计划终止公告](https://image.stephenfang.me/Curl/bug-bounty-announcement.png)

Daniel 于 2026 年 1 月 26 日发布的[漏洞赏金计划终止公告](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)

几个月后局面有了变化。迁到 GitHub 后，维护者发现漏洞报告不能添加分类标签，安全团队也无法留下仅内部可见的评论。3 月 1 日，项目[重新使用 HackerOne 接收漏洞报告](https://daniel.haxx.se/blog/2026/02/25/curl-security-moves-again/)，但没有恢复奖金。到了 4 月，误报明显减少，真实漏洞的确认率回升至 15% 至 16%，但报告频率也达到 2025 年的约两倍。Daniel 将当时的处境称为[「高质量的混乱」（High-Quality Chaos）](https://daniel.haxx.se/blog/2026/04/22/high-quality-chaos/)。之前，维护者把大量时间花在了排除误报上；如今，越来越多真实的问题摆在眼前，得靠他们一个个去排查和修复。

你可能从未听说过 `curl`，但日常用的设备里几乎都有它的影子。它和提供底层网络传输能力的程序库 `libcurl`，被广泛集成在主流操作系统、智能电视、家用路由器乃至车载系统中。项目负责人 Daniel Stenberg 在[三十周年回顾](https://daniel.haxx.se/blog/2026/11/11/30-years-of-internet-transfers-with-curl/)中估算，全球约有 **300 亿**个软件安装实例包含 `libcurl`。

很少有人会想到，这个如今需要应对大量 AI 安全审计的开源项目，最初只是为了给一个聊天机器人增加汇率查询功能。

1996 年，这位瑞典程序员想让自己参与维护的聊天室机器人回答一个简单的问题：「10 美元等于多少瑞典克朗？」为了回答这个问题，机器人需要定期从互联网上获取最新的汇率数据。Daniel 为此找来了一份只有一百多行代码的网络下载工具，并着手修改它。

这便是 `curl` 的起点。

## curl 是什么

`curl` 的读音与英文单词 curl 相同（/kɜːl/），名字也带有一个与 URL 有关的双关语：see URL。它干的活很单一：在你的电脑和网络资源之间收发数据。

平时打开网页，浏览器需要向服务器请求数据，解析返回的内容，再将其呈现为我们熟悉的网页。`curl` 则专注于数据传输本身：给它一个网络地址（URL），它就可以从那里获取数据，或向服务器发送数据。

`curl` 没有图形界面，只在终端里通过命令行运行。据 [curl 项目年表](https://curl.se/docs/history.html#2001)记载，2001 年随 Mac OS X 10.1 附带了 curl 7.7.2；2018 年，微软也开始在 Windows 10 中内置 `curl`。在 Linux 上，它同样是一个常见的命令行工具，许多发行版预装了它。

无论你使用 macOS、Windows 还是 Linux，即使没有编程经验，也可以打开系统的终端，输入几条简单的命令，体验一下 `curl` 的功能。

**获取网页内容**

```bash
curl https://stephenfang.me
```

敲下回车后，终端里会直接打印出这个网页的原始 HTML。

**查看服务器的响应信息**

```bash
curl -I https://stephenfang.me
```

这条命令会发起一个 HEAD 请求，仅获取服务器的响应头，不下载网页正文，用来快速判断服务器状态。如果返回 `200 OK`，便说明服务器成功响应了此次请求。

**下载文件**

```bash
curl -O https://stephenfang.me/favicon.png
```

这条命令尝试下载本站的站点图标（favicon），也就是浏览器标签页上显示的那枚小图标。`-O` 表示按远端原文件名保存，文件会落在终端当前所在的目录，而不是系统的「下载」文件夹。

**查询公网 IP 地址**

```bash
curl ifconfig.me
```

敲下回车后，终端会直接返回你当前的公网 IP 地址，排查网络问题时可以借助这样的服务。

只要说清「访问哪个地址、做什么操作」，`curl` 一行命令就能办完。三十年前，Daniel Stenberg 需要的正是这样一个工具。

## Amiga 与汇率机器人

Daniel 在[三十周年回顾](https://daniel.haxx.se/blog/2026/11/11/30-years-of-internet-transfers-with-curl/)中提到，1996 年瑞典普通家庭通过电话线和调制解调器拨号上网，平均连接速率大约只有 30 Kbps。当时除了网页，人们还常用 FTP 传输文件，借助 Gopher 检索信息。Daniel 经常使用的是 IRC（Internet Relay Chat），一种实时聊天工具。

![Windows 上的 HydraIRC 客户端界面示例](https://image.stephenfang.me/Curl/hydrairc-computer-hope.png)

Windows 上的 HydraIRC 客户端界面示例，图片来自 [Computer Hope](https://www.computerhope.com/jargon/i/irc.htm)

IRC 界面没有图片和表情包，只有滚动的昵称和一行行文字。一个频道类似于一个聊天室，频道名称以 # 符号开始。Daniel 当时常待在 EFnet 的 `#amiga` 频道里，里面聚着来自瑞典、德国、英国、美国等地的 Amiga 电脑玩家，聊硬件、编程技巧，也聊日常。

来自不同国家的用户聚在一起，货币换算成了一个时常需要解决的小问题。例如，比较各国电脑配件的价格往往要先把德国马克、瑞典克朗和美元换算成同一种货币。

Daniel 和几位朋友正好在维护着一个叫 Dancer 的聊天机器人用来响应频道指令。顺着大家的需求，一个很直接的想法冒了出来：汇率每天都在变，不如让 Dancer 每天自动去公开网页抓一次最新汇率表。这样群里任何人敲一行指令，机器人就能当场算出结果。

问题在于，如何让程序自动从网上下载汇率表？

当时 Daniel 家里的电脑是一台 Amiga 3000，搭载主频为 25 MHz 的 Motorola 68030 处理器。不过，最早几版程序主要是在公司使用的 Unix 环境中编写和测试的。直到 1997 年初，他才在家中换上一台运行 Windows 95 的奔腾电脑，并借助它远程使用公司的 Unix 系统。

![Amiga 3000](https://image.stephenfang.me/Curl/amiga-3000.jpeg)

Amiga 3000，与 Daniel 当年使用的电脑为同一型号。照片来自 [Reddit 的 r/amiga 社区](https://www.reddit.com/r/amiga/comments/18yzbn7/amiga_3000_sony_mavica_fd83_floppy_disk_digital/)

Daniel 少年时便在 Commodore 64 上学习编程，二十岁进入 IBM 工作，后来从事铁路系统相关的嵌入式和 Unix 开发。尽管已有多年的编程经验，他对当时尚处于发展阶段的 HTTP 协议并不熟悉。

为了给业余维护的聊天机器人增加一个功能，从头编写网络下载程序未免有些小题大做。他更希望找到一份简单的现成代码，尝试读懂它，再根据自己的需要进行修改。他找到了一个名为 `httpget` 的小型程序。

## 一百多行的 `httpget` 与邮件里的补丁

1996 年 11 月 11 日，巴西学生 Rafael Sagula 发布了 `httpget 0.1`。这个程序的源码只有一百多行，功能也很简单：连接指定的服务器，并从那里获取一个文件。它还不支持域名，用户必须输入服务器的数字 IP 地址。

代码短到能从头到尾读完，对 Daniel 反而是好事，可以逐行看懂再动手改。他后来[回忆](https://daniel.haxx.se/blog/2026/11/11/30-years-of-internet-transfers-with-curl/)，自己正是读完这百来行代码，才第一次看清「电脑向网站要一个文件」背后发生了什么：先建立到服务器的网络连接，用纯文本发一句极简短的请求，服务器收到后再把数据顺着连接传回来。

他修复了几个问题，并将 Dancer 中已有的域名解析代码移植到了 `httpget`。这样一来，用户就不必再手动查询服务器的 IP 地址了。

在今天仍能找到的早期源码中，Daniel 为这段代码留下了一句注释：

> Stolen from Dancer source code（从 Dancer 源代码里偷来）

他还在代码注释开了个玩笑：

> We wouldn't wanna use IP numbers for the rest of our lifes, would we?（我们总不能一辈子都用数字 IP 地址吧？）

1996 年没有 GitHub，也没有今天开发者熟悉的 Pull Request。开发者之间交换代码修改，往往通过电子邮件发送补丁（patch），用文本记录需要增加、删除或修改的代码，再由原作者决定是否合并。

Daniel 将自己的修改寄给了远在巴西的 Rafael。1996 年 12 月 17 日，Rafael 发布了包含这些改动的 `httpget 0.2`。

遗憾的是，最初的 0.1 版源码已经遗失。保存在 [curl/httpget 仓库](https://github.com/curl/httpget/blob/master/httpget-0.2.c)中的 0.2 版来自 Daniel 于 1997 年 1 月 17 日寄给朋友 Kjell Ericson 的一份副本，其中还有一些后续修改。

```c
/*
 *      HTTPGET - Ver. 0.2
 * Get a file using HTTP.
 * Compile with: gcc httpget.c -o httpget
 *           or: cc httpget.c -o httpget
 * Usage: httpget <host> <port> <remote_file> <local_file>
 *      Example: httpget 143.54.10.6 80 /info_logo.gif teste.gif
 * TODO: implement URLs.
 *
 * Rafael Sagula - sagula@inf.ufrgs.br
 *                 http://www.inf.ufrgs.br/~sagula
 *
 * Bibliography: "UNIX Network Programming" - Richard Stevens (rstevens@noao.edu)
 *               "Advanced Programming in UNIX Environment" - Richard Stevens (the same)
 *
 *      Daniel Stenberg - Daniel.Stenberg@sth.frontec.se
 *        Adjusted it slightly to accept named hosts on the command line. We
 *        wouldn't wanna use IP numbers for the rest of our lifes, would we?
 */

...

/* Stolen from Dancer source code: */
#ifndef INADDR_NONE
#define INADDR_NONE -1
#endif
struct hostent *GetHost(char *hostname)
{
  struct hostent *h = NULL;
  unsigned long in;

  if ( (in=inet_addr(hostname)) != INADDR_NONE ) {
    if ( (h=gethostbyaddr((char *)&in, sizeof(in), AF_INET)) == NULL )
      fprintf(stderr, "gethostbyaddr(2) failed for %s", hostname);
  } else if ( (h=gethostbyname(hostname)) == NULL ) {
    fprintf(stderr, "gethostbyname(2) failed for %s", hostname);
  }
  return (h);
}

...
```

文件头还留着一句 `TODO: implement URLs.` 这个后来以 URL 为核心的网络传输工具，在当时甚至还没有完整的 URL 支持。

后来的走向，是早期开源世界里常见的一幕：据 Daniel 回忆，Rafael 只是把代码公开了出来，没打算长期维护；慢慢地，Daniel 就接手了这个项目。

1997 年 4 月，Daniel 发布了支持 HTTP 代理的 `httpget 1.0`，开始陆续收到各国用户的反馈。那时的操作系统五花八门，随着越来越多的用户尝试在不同操作系统上运行它，跨平台兼容也逐渐成为这个项目需要解决的问题。

![curl 维护的 httpget 存档仓库](https://image.stephenfang.me/Curl/httpget-repo.png)

[curl 维护的 httpget 存档仓库](https://github.com/curl/httpget)

## 从 `httpget` 到 `urlget` 再到 `curl`

推着这个小工具跳出「网页下载器」定位的，还是那个每天抓汇率表的聊天机器人。Daniel 陆续发现了通过 Gopher 和 FTP 提供汇率数据的站点，便将这两种协议的支持加入了 `httpget`。

功能加上去了，名字却别扭起来：一个能跑三种协议的程序，再叫 `httpget` 已经名不副实。

1997 年 8 月，Daniel 把项目改名为 `urlget` 并发布 2.0 版。这次改名定下了一个延续至今的思路：**用户只需要提供 URL，程序便可以根据网址中指定的协议，选择相应的传输方式**。例如以下几种格式都要能够处理：

```text
http://example.com/file.txt
ftp://example.com/file.txt
gopher://example.com/
```

时间到了 1997 年末，用户的需求又发生了变化。除了下载文件，人们还希望使用这个工具上传数据、提交表单。`urlget` 名字中的 get（获取）已经不能准确描述它的功能。

Daniel 决定再改一次名，不仅命令要短方便敲，名字还要能联想到 URL，最后定下来叫 `curl`。开头的 `c` 代表客户端（Client），整个名字也包含了 see URL 的谐音。至于网上常说的“Curl URL Request Library”，其实是后来人们按字母倒推出来的反向缩写，并非当初起名的原意。

这里还有一段插曲。另一家叫 Curl Corporation 的公司早在 1997 年 11 月就注册了 [curl.com](https://curl.com/) 域名，并于 1998 年 5 月在美国注册了「CURL」商标，Daniel 很晚才知道这件事。2001 年 8 月，对方联系 Daniel 商讨「名称问题」，Daniel 回复说明两者毫无关联后，对方没有再跟进。curl 的 FAQ 里至今仍专门写明项目与那家 CURL 编程语言公司没有关系。

![Curl Corporation 的网站 curl.com](https://image.stephenfang.me/Curl/curl-corporation-website.png)

Curl Corporation 的网站 [curl.com](https://curl.com/)

1998 年 3 月 20 日，`curl 4.0` [正式发布](https://daniel.haxx.se/blog/2023/03/20/twenty-five-years-of-curl/)。它沿用了此前的版本编号，源码已经增长至约三千行，提供 24 个命令行选项，并支持 HTTP、Gopher 和 FTP 三种网络协议。但在当时，`curl` 仍只是一个用户不多的小型开源项目。

![Henrik Hellerstedt 于 1998 年设计的早期 curl 标志](https://image.stephenfang.me/Curl/curl-early-logo.jpg)

Henrik Hellerstedt 于 1998 年设计的早期 curl 标志，见 Daniel 的[二十五周年回顾](https://daniel.haxx.se/blog/2023/03/20/twenty-five-years-of-curl/)

1998 年 11 月，`curl` 4.8.4 在 Daniel 自己维护的网站上被下载了三百多次，他把这个数字记录在网站上，并顺势宣布为项目建立邮件列表。多年后，提起当时的这个数字，他依然觉得是一次意外的惊喜。

![Daniel 在二十五周年回顾中贴出的 1998 年 11 月官网截图](https://image.stephenfang.me/Curl/curl-website-1998.png)

Daniel 在[二十五周年回顾](https://daniel.haxx.se/blog/2023/03/20/twenty-five-years-of-curl/)中贴出的 1998 年 11 月官网截图，括号里注明 4.8.4 版在该站的下载量超过 300 次

此后，`curl` 陆续加入 HTTPS 等功能，并进入 Debian 等 Linux 发行版的软件仓库。

`curl` 项目于 1999 年末采用 CVS 进行版本管理，2010 年迁移至 Git 和 GitHub，今天我们仍然可以追溯它从 1999 年末开始的代码提交历史。

## 从命令行工具到软件基础设施

到 1999 年底，`curl` 已经能够很好地完成不少网络传输任务。但它的使用方式也带来了新的限制。

如果一款桌面软件或网站程序想借用 `curl` 联网，一种办法是在运行时另起一个 `curl` 进程，把网址和参数传进去，等它跑完再读回结果。这样每次请求都要启动一个新进程，也不便于复用连接和会话。

Daniel 早在 Amiga 开发时期就有将功能封装成程序库、供不同软件复用的经验。他很早便有了一个想法：能否把 `curl` 的网络传输能力直接提供给其他程序使用？他决定做一次彻底拆分。2000 年，项目经历了一次持续数月的内部重构。在相隔 139 天没有发布新版本后，Daniel 于 8 月 7 日发布了 [`curl 7.1`](https://daniel.haxx.se/blog/2024/08/06/libcurl-is-24-years-old/)。

![Daniel 在邮件列表中宣布 curl 7.1 发布，libcurl 首次随之提供](https://image.stephenfang.me/Curl/curl-7-1-announcement.png)

Daniel 在[邮件列表中宣布 curl 7.1 发布](https://curl.se/mail/archive-2000-08/0024.html)，libcurl 首次随之提供。

这一版把负责网络通信的核心代码从命令行外壳里剥离出来，封装成可供其他软件直接调用的组件库 `libcurl`。原来的命令行工具变成了调用这个核心库的客户端。从此，其他软件不必再启动一个外部的 `curl` 进程，而是可以直接在程序内部使用它的网络传输能力。

Daniel 为 `libcurl` 设计了一套相对简单的接口。以一次基本的 HTTP 请求为例，程序只需要创建一个传输句柄，设置 URL 等参数，再开始传输：

```c
// 使用现代 libcurl 接口编写的简化示例，省略了错误处理等细节

// 1. 先领一张“请求任务单”（准备一个传输句柄）
CURL *curl = curl_easy_init();
// 2. 在任务单上填好要访问的网址
curl_easy_setopt(curl, CURLOPT_URL, "https://example.com");
// 3. 真正发起网络请求，把网页内容拉回来
curl_easy_perform(curl);
// 4. 任务结束，收好任务单并释放占用的内存
curl_easy_cleanup(curl);
```

这种设计还有一个好处：当 `libcurl` 需要支持代理、超时设置或新的安全选项时，可以通过增加新的选项扩展功能，而不必频繁改变已有的调用方式。以后出现新协议或新的安全要求，只要往清单里加新选项就行，老软件不必大改代码。这套 2000 年定下的接口设计，二十多年后还在支撑大量现代软件。

`libcurl` 发布的同一个月，一个意想不到的推手出现了：PHP。当时，互联网正从静态网页向动态网站发展。PHP 被广泛用于搭建论坛、内容管理系统和电子商务网站，而这些运行在服务器上的程序也越来越需要主动访问其他网站和网络服务。通过 PHP 扩展，越来越多的开发者开始在不同的服务器和网络环境中使用 `libcurl`。这也让项目有机会发现和修复许多仅靠开发者自己的测试环境难以暴露的问题。

与此同时，Daniel 几次调整了项目的开源许可证。1998 年从 GPL 切换到 MPL，2001 年开始提供 MIT 与 MPL 双许可，2002 年起仅使用相对宽松的 MIT 风格许可证。这使得其他开源项目、商业软件和硬件厂商都能更方便地集成 `libcurl`。随着 Linux 和 BSD 系统陆续将 `curl` 纳入软件仓库，它也逐渐成为主流操作系统的一部分。

2016 年，Daniel 开始在自己的博客上[收集不同产品中出现的 curl 版权声明](https://daniel.haxx.se/blog/2016/10/03/screenshotted-curl-credits/?utm_source=chatgpt.com)。随着世界各地的用户陆续向他发来截图和照片，这篇文章逐渐成了一份颇为有趣的开源软件使用档案。

在这些照片中，既能看到 iOS、Android 等移动操作系统的开源许可证页面，也能找到 YouTube、Spotify 和 Netflix 等常用应用的身影。甚至在《侠盗猎车手 V》《荒野大镖客：救赎 2》等游戏的片尾致谢中，也能看到 curl 项目的名字。

![《侠盗猎车手 V》片尾致谢中的 curl 项目名称](https://image.stephenfang.me/Curl/gta-v-credits-curl.jpeg)

《侠盗猎车手 V》片尾致谢中的 curl 项目名称，收录于 Daniel 的[版权声明截图合集](https://daniel.haxx.se/blog/2016/10/03/screenshotted-curl-credits)。

除了运行在电脑和手机上的软件，`curl` 还进入了各种联网设备：任天堂 Switch、PlayStation 5、Kindle Paperwhite 电子书阅读器、徕卡 M11 相机、飞利浦 Hue 智能照明系统，乃至西门子 EQ900 全自动咖啡机。

![Nintendo Switch 开源许可页面中的 curl 版权声明](https://image.stephenfang.me/Curl/curl-in-nintendo-switch.jpeg)

Nintendo Switch 开源许可页面中的 curl 版权声明。照片由 Anders Nilsson 提供，收录于 Daniel 的[版权声明截图合集](https://daniel.haxx.se/blog/2016/10/03/screenshotted-curl-credits/)。

汽车也是其中一个应用领域。从宝马 i3、大众 Polo 到沃尔沃 XC40 Recharge，都曾被记录下包含 curl 版权声明的车载系统。

![Anders Nilsson 提供的宝马车机开源许可页照片](https://image.stephenfang.me/Curl/curl-in-bmw.jpeg)

Anders Nilsson 提供的[宝马车机开源许可页照片](https://daniel.haxx.se/blog/2016/10/03/screenshotted-curl-credits)，其中列有 libCurl 字样

对于开发者来说，一个更熟悉的例子是 Git。当使用 HTTP 或 HTTPS 协议从远程仓库拉取代码时，Git 会借助 `libcurl` 完成网络数据传输。

`curl` 甚至与人类的火星探索产生了联系。2020 年，NASA 在与 Daniel 的邮件交流中确认了对 curl 的使用。2021 年 4 月，随着「机智号」（Ingenuity）火星直升机完成首次飞行，Daniel 的 GitHub 个人主页上也多了一枚火星直升机任务贡献者徽章，以纪念参与相关开源软件开发的贡献者。

![Daniel Stenberg 的 GitHub 主页上的火星直升机任务贡献者徽章](https://image.stephenfang.me/Curl/github-mars-helicopter-badge.png)

Daniel Stenberg 的 GitHub 主页上的[火星直升机任务贡献者徽章](https://github.com/bagder?tab=achievements&achievement=mars-2020-contributor)

从网站后台、游戏主机，到汽车、家用电器和航天任务，这些用途迥异的产品背后都有一个共同的需求：通过网络收发数据。而 `libcurl` 为开发者提供了一套现成的解决方案，让他们不必在每一款产品中重新实现网络传输功能。

## AI 时代的 curl

随着 AI Agent 的普及，`curl` 又多了一类使用者。当 AI Agent 需要获取网页内容、查询实时数据、调用 API 或下载文件时，可以借助 `curl`。它广泛存在于主流操作系统中，使用方式简单，不需要为每项网络请求单独编写程序，执行结果也便于程序处理。

在 AI 开始大量参与软件安全审计之前，`curl` 已经经历了二十多年的开发。从 1996 年到 2019 年，Daniel 主要利用业余时间维护这个项目。白天上班，晚上等家人睡下后再抽出一两个小时写代码。直到 2019 年加入安全软件公司 [wolfSSL](https://daniel.haxx.se/job.html)，他才得以全职从事 `curl` 的开发和维护。前文提到的漏洞赏金计划也始于这一年。在运行的七年间，项目累计确认了 **87 个**真实漏洞，发放奖金超过 **10 万美元**。

2026 年 5 月，Daniel 在[博客](https://daniel.haxx.se/blog/2026/05/11/mythos-finds-a-curl-vulnerability/)中提到，AISLE 等 AI 审计工具已促成约 200 至 300 项缺陷修复。Mythos 首份报告中的五个疑似安全漏洞，经复核确认了一个低危漏洞；报告还列出约二十项普通缺陷。

每个漏洞都需要经过复现、风险评估、代码修复和测试，这些工作占用了维护者原本用于日常开发的时间。2026 年 6 月 24 日发布的 [curl 8.21.0](https://daniel.haxx.se/blog/2026/06/24/curl-8-21-0/) 一次公布了 18 项安全修复，创下项目单个版本的纪录。`curl` 通常每八周发布一个新版本，期间还需要留出时间供社区测试。面对不断增加的漏洞报告，维护团队已经很难兼顾安全修复与日常开发。

到了 7 月，`curl` 暂停接收安全漏洞报告，但项目本身并没有停止开发。在这一个月里，维护者终于有时间审阅此前积压的代码合并请求、完善文档，以及继续开发那些因处理漏洞而被搁置的功能。Daniel 在 8 月初发表的 [What the bliss taught us](https://daniel.haxx.se/blog/2026/08/03/what-the-bliss-taught-us/?utm_source=chatgpt.com) 一文中回忆，这段时间让他们重新找回了参与开源项目的乐趣。

![Daniel 在 2026 年 6 月 15 日宣布暂停接收漏洞报告的博客文章中分享的个人照片](https://image.stephenfang.me/Curl/daniel-2026-selfie.jpeg)

Daniel 在 2026 年 6 月 15 日[宣布暂停接收漏洞报告的博客文章](https://daniel.haxx.se/blog/2026/06/15/curl-summer-of-bliss/)中分享的个人照片

8 月恢复受理后，报告数量带来的压力依然存在。10 月 26 日，`curl` 正式[调整了漏洞处理流程](https://daniel.haxx.se/blog/2026/10/20/do-minor-curl-vulnerabilities-in-the-open/?utm_source=chatgpt.com)：低危和中危漏洞改为在 GitHub 上公开提交和讨论，只有高危和严重漏洞继续通过私有渠道处理。

据 Daniel 统计，过去几年收到的报告中，超过九成可初步判定为低于高危级别。公开处理并不会减少每份报告所需的工作量，但可以让更多社区成员参与分析和修复，也便于 Linux 发行版等下游用户提前跟进安全更新。代价是部分漏洞可能在修复版本发布之前被外界知晓。

## 用 Rust 重写 curl？

除了调整漏洞处理流程，谈到 `curl` 的安全性时，业界争论多年的另一个话题是：要不要用 Rust 重写它？

`curl` 的核心代码使用 C 语言编写，而 Rust 可以在语言层面避免许多内存安全问题。以往，重写这样一个规模的项目需要投入大量人力和时间。到了 2026 年下半年，已经有开发者开始借助 AI 尝试用 Rust 重新实现 `curl` 和 `libcurl`。

11 月 17 日，Daniel 在 [Actual curl rewrites in rust](https://daniel.haxx.se/blog/2026/11/17/actual-curl-rewrites-in-rust/?utm_source=chatgpt.com) 一文中公布了两组数字：在 AI 花费三个多星期将约 18.5 万行 C 代码转换成约 34 万行 Rust 代码的同时，原来的 `curl` 项目已经合并了三百多次代码提交，其中包括两百多项缺陷修复。

![Daniel 在讨论用 Rust 重写 curl 的文章中贴出的仿 O'Reilly 技术书籍封面图片](https://image.stephenfang.me/Curl/rust-rewrite-cover.png)

Daniel 在[讨论用 Rust 重写 curl 的文章](https://daniel.haxx.se/blog/2026/11/17/actual-curl-rewrites-in-rust/)中贴出的一张仿 O'Reilly 技术书籍封面的图片，调侃把重写 curl 当成周末项目

Daniel 还统计了当年截至 11 月 17 日确认的 81 个安全漏洞，其中只有 14 个属于使用 Rust 等内存安全语言后很可能避免的问题。其余漏洞仍然需要开发者逐一分析和修复。

经过近三十年的开发，`curl` 积累了大量处理不同操作系统、网络环境和服务器行为的代码。许多兼容性问题是在用户实际使用过程中发现的，单靠阅读协议文档很难事先考虑周全。即使 AI 能在几周内完成代码转换，新的实现仍然需要经过大量测试，并跟上原项目的开发进度。

因此，Daniel 更愿意在现有代码的基础上逐步重构，同时保持对外接口与既有行为的兼容性。对于那些已经集成 `libcurl` 的软件和设备来说，它们可以继续获得安全修复和功能更新，而不必因为底层技术路线切换而被迫重新适配。

## 尾声

1996 年，Daniel 为了让 IRC 聊天机器人 Dancer 回答一道汇率换算题，在互联网上找到了一百多行代码。

三十年后，Dancer 早已停止运行，`httpget` 的原作者 Rafael Sagula 也已于 [2016 年 6 月 26 日](https://curl.se/docs/history.html#2016)去世。当年聊天室里的德国马克甚至已经退出流通，但那个小小的下载工具，却随着一代又一代软件进入了我们的电脑、手机和汽车。

在今天，如果问 AI 助手一件售价 100 欧元的外套折合多少人民币，它仍然可能借助 `curl` 从互联网上取回一份汇率表。

两代聊天机器人，相隔三十年，借助近似的同一款项目完成汇率查询。

Daniel 当年只是想给一个聊天机器人增加功能，那个机器人已经成为历史，而为它解决问题的工具却成了后来无数软件的一部分。

---

**特别声明**

「代码背后」是一档聚焦软件历史与技术演变的专栏，本文是专栏的第一篇文章。内容主要参考 curl 官方历史资料、早期源码，以及 Daniel Stenberg 本人的回忆与访谈整理而成，完稿后使用 Gemini 4 Neon 模型润色了部分段落。

如果对内容有疑问或想法，欢迎在评论区留言交流。

## 参考资料

- [Daniel Stenberg — 30 years of Internet transfers with curl（2026）](https://daniel.haxx.se/blog/2026/11/11/30-years-of-internet-transfers-with-curl/)
- [Daniel Stenberg — twenty-five years of curl（2023）](https://daniel.haxx.se/blog/2023/03/20/twenty-five-years-of-curl/)
- [Daniel Stenberg — The end of the curl bug-bounty（2026）](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/)
- [Daniel Stenberg — High-Quality Chaos（2026）](https://daniel.haxx.se/blog/2026/04/22/high-quality-chaos/)
- [Daniel Stenberg — Mythos finds a curl vulnerability（2026）](https://daniel.haxx.se/blog/2026/05/11/mythos-finds-a-curl-vulnerability/)
- [Daniel Stenberg — Death by a thousand slops（2025）](https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/)
- [Daniel Stenberg — 2026 年 7 月暂停受理漏洞报告的回顾](https://daniel.haxx.se/blog/2026/08/03/)
- [Daniel Stenberg — Do minor curl vulnerabilities in the open（2026）](https://daniel.haxx.se/blog/2026/10/20/do-minor-curl-vulnerabilities-in-the-open/)
- [Daniel Stenberg — curl 8.21.0 发布记录（2026）](https://daniel.haxx.se/blog/2026/06/24/curl-8-21-0/)
- [Daniel Stenberg — AI 参与重写 curl 的看法（2026）](https://daniel.haxx.se/blog/2026/11/17/actual-curl-rewrites-in-rust/)
- [Daniel Stenberg — libcurl is 24 years old（2024）](https://daniel.haxx.se/blog/2024/08/06/libcurl-is-24-years-old/)
- [curl — How curl Became Like This（项目年表）](https://curl.se/docs/history.html)
- [Everything curl — How it started](https://everything.curl.dev/project/started.html)
- [httpget 源码存档](https://github.com/curl/httpget)
- [httpget 0.2 留存源码](https://github.com/curl/httpget/blob/master/httpget-0.2.c)
- [curl 7.1 发布邮件](https://curl.se/mail/archive-2000-08/0024.html)
- [PHP 4.0.2 发布公告（PHP 官方新闻档案）](https://www.php.net/archive/2000.php)
- [curl 的名字与 Daniel 在 2001 年的回信](https://curl.se/docs/thename.html)
- [微软 Windows 10 1803 命令行更新说明](https://devblogs.microsoft.com/commandline/windows10v1803/)
- [curl 许可原文](https://curl.se/docs/copyright.html)
- [Daniel 收集的产品许可截图（Nintendo Switch、宝马车机等）](https://daniel.haxx.se/blog/2016/10/03/screenshotted-curl-credits/)
