// 默认婚礼请柬配置（支持中英双语 + 3套高端主题 + 零后端接单交付）
// 交付客户时只需在右侧「接单配置工作台」修改后一键导出单文件 HTML 或覆盖此配置
window.DEFAULT_WEDDING_CONFIG = {
  theme: "editorial", // "editorial" | "neochinese" | "cinema"
  lang: "zh",         // "zh" | "en"
  studioMode: true,   // 导出给客户的纯净单文件会自动设为 false

  couple: {
    groom: { zh: "林砚舟", en: "Ethan Lin" },
    bride: { zh: "苏晚晴", en: "Claire Su" },
    monogram: "E & C",
    tagline: {
      zh: "山海辽阔，我们决定一起走完余生",
      en: "Two souls, one timeless journey"
    },
    envelopeNote: {
      zh: "诚挚邀请您见证我们的重要时刻",
      en: "You are cordially invited to celebrate our wedding"
    },
    waxSealText: "E·C",
    invitationLetter: {
      zh: "亲爱的朋友：\n从初次相遇的心动，到朝夕相伴的笃定，我们走过了四季流转。在这段珍贵的旅程里，感谢你曾见证我们的欢笑与成长。诚邀你拨冗出席我们的婚礼，共同举杯，定格这一生最温柔的瞬间。",
      en: "Dearest friends and family,\nFrom our very first conversation to every quiet morning since, you have been part of the story that brought us here. We would be truly honored to have you celebrate with us as we begin our forever."
    }
  },

  event: {
    dateISO: "2027-05-20T16:30:00-07:00",
    displayDate: {
      zh: "2027年 05月 20日 · 星期四",
      en: "Thursday, May 20, 2027"
    },
    timeRange: "16:30 - 21:30",
    venueName: {
      zh: "纳帕谷庄园 · 葡萄园草坪宴会厅",
      en: "The Estate Yountville · Vineyard Lawn"
    },
    venueAddress: {
      zh: "美国加州纳帕谷华盛顿街 6481 号（Napa Valley, CA）",
      en: "6481 Washington St, Yountville, CA 94599, USA"
    },
    lat: 38.4016,
    lng: -122.3608,
    dressCode: {
      zh: "香槟色 / 燕麦白 / 柔和大地色系",
      en: "Champagne, Ivory & Warm Earth Tones"
    }
  },

  media: {
    // 精选高质感露脸婚纱主图（支持工作台直接上传本地照片转为离线 DataURL）
    heroImage: "./assets/hero-couple.jpg",
    bgmUrl: "", // 留空则使用内置 Web Audio 柔和钢琴八音盒氛围旋律，填入 MP3 链接则自动播放自定义音乐
    bgmTitle: {
      zh: "Clair de Lune · 婚礼八音盒",
      en: "Clair de Lune · Music Box"
    },
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
        caption: { zh: "初见 · 巴黎左岸的午后", en: "First Glance · Left Bank Afternoon" }
      },
      {
        url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
        caption: { zh: "约定 · 落日海边的誓言", en: "The Promise · Sunset by the Coast" }
      },
      {
        url: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
        caption: { zh: "花期 · 春日林间漫步", en: "In Bloom · Spring Woodland Walk" }
      },
      {
        url: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
        caption: { zh: "序章 · 期待与你举杯", en: "Prologue · Waiting to Toast With You" }
      }
    ]
  },

  story: [
    {
      year: "2023.04",
      title: { zh: "雨后书店的偶遇", en: "A Rainy Bookstore Encounter" },
      desc: {
        zh: "同时伸手去拿最后一本建筑画册，聊完两杯手冲咖啡，雨停了，故事开始了。",
        en: "We reached for the same architecture monograph, shared two pour-overs, and forgot about the rain."
      }
    },
    {
      year: "2024.10",
      title: { zh: "京都秋日的长途漫步", en: "Autumn Walks in Kyoto" },
      desc: {
        zh: "在鸭川晚风里走过两万步，发现彼此连发呆的节奏都刚好合拍。",
        en: "Twenty thousand steps along the Kamo River proved even our silences felt like home."
      }
    },
    {
      year: "2026.08",
      title: { zh: "星光下的“我愿意”", en: "“Yes” Under the Stars" },
      desc: {
        zh: "没有喧闹的仪式，只有海风、鲜花和一枚藏了半年的戒指。",
        en: "No crowd, no noise—just ocean breeze, wildflowers, and a ring kept secret for six months."
      }
    }
  ],

  schedule: [
    { time: "16:30", title: { zh: "宾客签到 & 香槟迎宾", en: "Guest Arrival & Champagne" }, detail: { zh: "兰轩入口领取专属席位卡与拍立得留念", en: "Welcome drinks & Polaroid guestbook" } },
    { time: "17:15", title: { zh: "草坪证婚仪式", en: "Garden Ceremony" }, detail: { zh: "落日余晖下交换誓言与戒指", en: "Vows & ring exchange at golden hour" } },
    { time: "18:30", title: { zh: "烛光晚宴 & 祝酒", en: "Candlelight Dinner & Toasts" }, detail: { zh: "法式季节主厨菜单与微醺爵士乐队", en: "Seasonal tasting menu & live jazz" } },
    { time: "20:30", title: { zh: "星空 After Party", en: "Starlight After Party" }, detail: { zh: "切蛋糕、第一支舞与仙女棒合影", en: "Cake cutting, first dance & sparklers" } }
  ],

  rsvp: {
    // 可选：填入 Formspree / Make / Google Apps Script Webhook 地址实现零服务器收集回执；留空则本地演示并实时展示在祝福墙
    webhookUrl: "",
    deadline: { zh: "请于 2027年5月1日 前回复", en: "Kindly reply by May 1, 2027" },
    initialWishes: [
      { name: "Oliver & Mia", guests: 2, status: "attending", message: "Counting down the days to celebrate you two in Napa Valley!", time: "2h ago" },
      { name: "Sophia Bennett", guests: 2, status: "attending", message: "Obsessed with this 3D wax seal invite! Can't wait to raise a glass with you both.", time: "5h ago" },
      { name: "林知夏", guests: 2, status: "attending", message: "从校园看到婚纱，一定要狠狠幸福呀！🥂", time: "1d ago" }
    ]
  }
};
