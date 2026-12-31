/* ==========================================================================
   Atelier Wedding Invite Engine
   3D Envelope · 3 Themes · Bilingual (ZH/EN) · Ambient Music Box · Single-File Export
   ========================================================================== */

(function () {
  const I18N = {
    zh: {
      envKicker: "WEDDING INVITATION · 婚礼请柬",
      envHint: "点击火漆印 · 开启请柬",
      heroEyebrow: "WE ARE GETTING MARRIED",
      secLetterTitle: "诚挚邀请",
      secCountdownTitle: "静候佳期",
      secStoryTitle: "我们的故事",
      secGalleryTitle: "定格瞬间",
      secScheduleTitle: "婚礼日程与地点",
      secRsvpTitle: "出席回执与祝福",
      days: "天", hours: "时", mins: "分", secs: "秒",
      dressPrefix: "着装建议：",
      amap: "高德地图",
      gmap: "Google Maps",
      appleMap: "Apple 地图",
      rsvpNamePh: "您的姓名",
      rsvpMsgPh: "写下给新人的祝福或忌口备注...",
      rsvpAttend: "准时出席",
      rsvpDecline: "遗憾缺席",
      guestSuffix: "位宾客",
      submitBtn: "提交回执与祝福",
      rsvpOkLocal: "已收到您的回执与祝福，已同步展示在下方祝福墙 ✨",
      rsvpOkWebhook: "回执已成功发送给新人，期待婚礼相见 ✨",
      rsvpErr: "提交遇到网络波动，已为您本地保留祝福。",
      statusAttending: "出席",
      statusDeclined: "云祝福",
      langToggle: "EN"
    },
    en: {
      envKicker: "WEDDING INVITATION",
      envHint: "TAP WAX SEAL TO OPEN",
      heroEyebrow: "WE ARE GETTING MARRIED",
      secLetterTitle: "With All Our Love",
      secCountdownTitle: "Counting Down",
      secStoryTitle: "Our Love Story",
      secGalleryTitle: "Captured Moments",
      secScheduleTitle: "Schedule & Venue",
      secRsvpTitle: "R.S.V.P & Wishes",
      days: "DAYS", hours: "HRS", mins: "MIN", secs: "SEC",
      dressPrefix: "Dress Code: ",
      amap: "Amap",
      gmap: "Google Maps",
      appleMap: "Apple Maps",
      rsvpNamePh: "Your Full Name",
      rsvpMsgPh: "Leave a warm wish or dietary note...",
      rsvpAttend: "Joyfully Accepts",
      rsvpDecline: "Regretfully Declines",
      guestSuffix: "Guest(s)",
      submitBtn: "Send RSVP & Wish",
      rsvpOkLocal: "Thank you! Your RSVP & wish are now on the guestbook ✨",
      rsvpOkWebhook: "RSVP delivered to the couple. Can't wait to celebrate ✨",
      rsvpErr: "Network hiccup—saved locally on the guestbook.",
      statusAttending: "Attending",
      statusDeclined: "With Love",
      langToggle: "中文"
    }
  };

  // 深拷贝初始配置
  const state = JSON.parse(JSON.stringify(window.DEFAULT_WEDDING_CONFIG));
  const $ = (id) => document.getElementById(id);

  // 本地持久化祝福（按新人名字区分 key）
  const storageKey = () => `atelier_wishes_${state.couple.monogram}`;
  let wishes = [];

  function loadWishes() {
    try {
      const saved = localStorage.getItem(storageKey());
      wishes = saved ? JSON.parse(saved) : [...state.rsvp.initialWishes];
    } catch {
      wishes = [...state.rsvp.initialWishes];
    }
  }

  function saveWishes() {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(wishes));
    } catch {}
  }

  const pick = (obj) => {
    if (obj && typeof obj === "object" && ("zh" in obj || "en" in obj)) {
      return obj[state.lang] || obj.zh || obj.en || "";
    }
    return obj || "";
  };

  /* ==================== 柔和钢琴八音盒 BGM（零外部依赖） ==================== */
  const MusicEngine = {
    playing: false,
    ctx: null,
    timer: null,
    audioEl: null,
    step: 0,
    // 温暖梦幻的 Cmaj9 / Fmaj7 / Am7 / G6 分解和弦频率表
    notes: [
      261.63, 329.63, 392.00, 493.88, 587.33, 493.88, 392.00, 329.63,
      349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 349.23, 440.00,
      220.00, 261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 261.63,
      196.00, 246.94, 293.66, 392.00, 440.00, 392.00, 293.66, 246.94
    ],
    playNote(freq) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.65);
    },
    start() {
      if (this.playing) return;
      if (state.media.bgmUrl && state.media.bgmUrl.trim()) {
        if (!this.audioEl || this.audioEl.src !== state.media.bgmUrl.trim()) {
          this.audioEl = new Audio(state.media.bgmUrl.trim());
          this.audioEl.loop = true;
        }
        this.audioEl.play().catch(() => {});
      } else {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.ctx) this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") this.ctx.resume();
        this.timer = setInterval(() => {
          this.playNote(this.notes[this.step % this.notes.length]);
          this.step++;
        }, 560);
      }
      this.playing = true;
      updateMusicUI();
    },
    stop() {
      if (this.audioEl) {
        this.audioEl.pause();
      }
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.playing = false;
      updateMusicUI();
    },
    toggle() {
      this.playing ? this.stop() : this.start();
    }
  };

  function updateMusicUI() {
    const btn = $("btnToggleMusic");
    if (!btn) return;
    btn.classList.toggle("playing", MusicEngine.playing);
    $("musicStatusText").textContent = MusicEngine.playing ? "ON" : "BGM";
  }

  /* ==================== 氛围微粒画布（花瓣 / 金箔） ==================== */
  function initParticles() {
    const canvas = $("particleCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let particles = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 20; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.5 + Math.random() * 2.8,
        vy: 0.25 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: 0.18 + Math.random() * 0.35,
        rot: Math.random() * Math.PI * 2
      });
    }

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const color =
        state.theme === "neochinese" || state.theme === "imperialred"
          ? "236, 194, 109"
          : state.theme === "botanical"
          ? "115, 148, 120"
          : state.theme === "vogue"
          ? "90, 90, 90"
          : state.theme === "cinema"
          ? "212, 175, 122"
          : "184, 146, 106";

      particles.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
        p.rot += 0.01;
        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(${color}, ${p.alpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ==================== 核心渲染函数 ==================== */
  function renderInvitation() {
    const t = I18N[state.lang];
    const frame = $("phoneFrame");
    frame.setAttribute("data-theme", state.theme);

    // 纯净模式控制（客户交付单文件自动隐藏工作台）
    $("appShell").classList.toggle("pure-mode", !state.studioMode);

    // 语言切换按钮
    $("btnToggleLang").textContent = t.langToggle;

    // 3D 信封文字
    const groom = pick(state.couple.groom);
    const bride = pick(state.couple.bride);
    $("envKicker").textContent = t.envKicker;
    $("envNames").textContent = `${groom} & ${bride}`;
    $("envMiniDate").textContent = pick(state.event.displayDate);
    $("envMonogram").textContent = state.couple.monogram;
    $("envMiniNote").textContent = pick(state.couple.envelopeNote);
    $("waxSeal").textContent = state.couple.waxSealText;
    $("envHint").textContent = t.envHint;

    // Hero 封面
    $("heroBg").style.backgroundImage = `url("${state.media.heroImage}")`;
    $("heroEyebrow").textContent = t.heroEyebrow;
    $("heroNames").innerHTML = `${escapeHtml(groom)}<span class="amp">&amp;</span>${escapeHtml(bride)}`;
    $("heroTagline").textContent = pick(state.couple.tagline);
    $("heroDatePill").textContent = `${pick(state.event.displayDate)} · ${state.event.timeRange}`;

    // 邀请信
    $("secLetterTitle").textContent = t.secLetterTitle;
    $("letterBody").textContent = pick(state.couple.invitationLetter);

    // 倒计时标签
    $("secCountdownTitle").textContent = t.secCountdownTitle;
    $("lblDays").textContent = t.days;
    $("lblHours").textContent = t.hours;
    $("lblMins").textContent = t.mins;
    $("lblSecs").textContent = t.secs;

    // 恋爱时间轴
    $("secStoryTitle").textContent = t.secStoryTitle;
    $("storyTimeline").innerHTML = state.story
      .map(
        (item) => `
      <div class="timeline-item">
        <div class="timeline-year">${escapeHtml(item.year)}</div>
        <div class="timeline-title">${escapeHtml(pick(item.title))}</div>
        <div class="timeline-desc">${escapeHtml(pick(item.desc))}</div>
      </div>`
      )
      .join("");

    // 画廊
    $("secGalleryTitle").textContent = t.secGalleryTitle;
    $("galleryGrid").innerHTML = state.media.gallery
      .map(
        (img, idx) => `
      <div class="gallery-card" data-gallery-idx="${idx}">
        <img src="${escapeAttr(img.url)}" alt="${escapeAttr(pick(img.caption))}" loading="lazy" />
        <div class="gallery-caption">${escapeHtml(pick(img.caption))}</div>
      </div>`
      )
      .join("");

    document.querySelectorAll(".gallery-card").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.getAttribute("data-gallery-idx"));
        const item = state.media.gallery[idx];
        if (!item) return;
        $("lightboxImg").src = item.url;
        $("lightboxCaption").textContent = pick(item.caption);
        $("lightbox").classList.add("open");
      });
    });

    // 日程与场地
    $("secScheduleTitle").textContent = t.secScheduleTitle;
    $("scheduleList").innerHTML = state.schedule
      .map(
        (row) => `
      <div class="schedule-row">
        <div class="schedule-time">${escapeHtml(row.time)}</div>
        <div class="schedule-info">
          <h4>${escapeHtml(pick(row.title))}</h4>
          <p>${escapeHtml(pick(row.detail))}</p>
        </div>
      </div>`
      )
      .join("");

    const venueName = pick(state.event.venueName);
    const venueAddr = pick(state.event.venueAddress);
    $("venueName").textContent = venueName;
    $("venueAddr").textContent = venueAddr;
    $("venueDress").textContent = `${t.dressPrefix}${pick(state.event.dressCode)}`;

    const q = encodeURIComponent(`${venueName} ${venueAddr}`);
    $("mapAmap").textContent = t.amap;
    $("mapAmap").href = `https://uri.amap.com/marker?position=${state.event.lng},${state.event.lat}&name=${encodeURIComponent(venueName)}`;
    $("mapAmap").style.display = state.lang === "zh" ? "inline-block" : "none";
    $("mapGoogle").textContent = t.gmap;
    $("mapGoogle").href = `https://www.google.com/maps/search/?api=1&query=${q}`;
    $("mapApple").textContent = t.appleMap;
    $("mapApple").href = `https://maps.apple.com/?q=${q}`;

    // RSVP 区域
    $("secRsvpTitle").textContent = t.secRsvpTitle;
    $("rsvpDeadline").textContent = pick(state.rsvp.deadline);
    $("rsvpName").placeholder = t.rsvpNamePh;
    $("rsvpMessage").placeholder = t.rsvpMsgPh;
    $("btnSubmitRsvp").textContent = t.submitBtn;

    const statusSel = $("rsvpStatus");
    statusSel.options[0].text = t.rsvpAttend;
    statusSel.options[1].text = t.rsvpDecline;
    const guestSel = $("rsvpGuests");
    for (let i = 0; i < guestSel.options.length; i++) {
      const val = guestSel.options[i].value;
      guestSel.options[i].text = `${val}${val === "4" ? "+" : ""} ${t.guestSuffix}`;
    }

    renderWishes();

    // Footer
    $("inviteFooter").textContent = `${state.couple.monogram} · ${groom} & ${bride}`;
    document.title = `${groom} & ${bride} · Wedding Invitation`;
  }

  function renderWishes() {
    const t = I18N[state.lang];
    $("wishesList").innerHTML = wishes
      .map(
        (w) => `
      <div class="wish-item">
        <div class="wish-head">
          <span class="wish-name">${escapeHtml(w.name)}</span>
          <span class="wish-meta">${w.status === "attending" ? t.statusAttending : t.statusDeclined} · ${w.guests} ${t.guestSuffix}</span>
        </div>
        <div class="wish-text">${escapeHtml(w.message || "Best wishes!")}</div>
      </div>`
      )
      .join("");
  }

  /* ==================== 倒计时刷新 ==================== */
  function startCountdown() {
    function tick() {
      const target = new Date(state.event.dateISO).getTime();
      const diff = Math.max(0, target - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      $("cdDays").textContent = String(days).padStart(2, "0");
      $("cdHours").textContent = String(hours).padStart(2, "0");
      $("cdMins").textContent = String(mins).padStart(2, "0");
      $("cdSecs").textContent = String(secs).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ==================== 3D 信封交互 ==================== */
  function openEnvelope(autoMusic = true) {
    const env = $("envelope3d");
    const stage = $("envelopeStage");
    if (env.classList.contains("is-opening")) return;
    env.classList.add("is-opening");
    if (autoMusic) MusicEngine.start();

    setTimeout(() => {
      stage.classList.add("opened");
      $("inviteScroll").classList.add("revealed");
      triggerScrollReveal();
    }, 1050);
  }

  function resetEnvelope() {
    $("envelope3d").classList.remove("is-opening");
    $("envelopeStage").classList.remove("opened");
    $("inviteScroll").scrollTop = 0;
  }

  /* ==================== 滚动显影 ==================== */
  function triggerScrollReveal() {
    const container = $("inviteScroll");
    const items = container.querySelectorAll(".reveal-on-scroll");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { root: container, threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  /* ==================== 接单工作台绑定与单文件导出 ==================== */
  function syncStudioInputs() {
    if (!state.studioMode) return;
    $("inGroomZh").value = state.couple.groom.zh;
    $("inBrideZh").value = state.couple.bride.zh;
    $("inGroomEn").value = state.couple.groom.en;
    $("inBrideEn").value = state.couple.bride.en;
    $("inWaxSeal").value = state.couple.waxSealText;
    $("inDateISO").value = state.event.dateISO;
    $("inTaglineZh").value = state.couple.tagline.zh;
    $("inTaglineEn").value = state.couple.tagline.en;
    $("inVenueZh").value = state.event.venueName.zh;
    $("inVenueEn").value = state.event.venueName.en;
    $("inAddrZh").value = state.event.venueAddress.zh;
    $("inAddrEn").value = state.event.venueAddress.en;
    $("inHeroImg").value = state.media.heroImage;
    $("inBgmUrl").value = state.media.bgmUrl || "";
    $("inWebhookUrl").value = state.rsvp.webhookUrl || "";

    document.querySelectorAll("#themeSwitcher .theme-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.themeVal === state.theme);
    });
    document.querySelectorAll("#langSwitcher .theme-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.langVal === state.lang);
    });
  }

  function bindStudioControls() {
    if (!state.studioMode) return;

    const bindInput = (id, setter) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener("input", (e) => {
        setter(e.target.value);
        renderInvitation();
      });
    };

    bindInput("inGroomZh", (v) => (state.couple.groom.zh = v));
    bindInput("inBrideZh", (v) => (state.couple.bride.zh = v));
    bindInput("inGroomEn", (v) => (state.couple.groom.en = v));
    bindInput("inBrideEn", (v) => (state.couple.bride.en = v));
    bindInput("inWaxSeal", (v) => {
      state.couple.waxSealText = v;
      state.couple.monogram = v;
    });
    bindInput("inDateISO", (v) => (state.event.dateISO = v));
    bindInput("inTaglineZh", (v) => (state.couple.tagline.zh = v));
    bindInput("inTaglineEn", (v) => (state.couple.tagline.en = v));
    bindInput("inVenueZh", (v) => (state.event.venueName.zh = v));
    bindInput("inVenueEn", (v) => (state.event.venueName.en = v));
    bindInput("inAddrZh", (v) => (state.event.venueAddress.zh = v));
    bindInput("inAddrEn", (v) => (state.event.venueAddress.en = v));
    bindInput("inHeroImg", (v) => (state.media.heroImage = v));
    bindInput("inBgmUrl", (v) => (state.media.bgmUrl = v));
    bindInput("inWebhookUrl", (v) => (state.rsvp.webhookUrl = v));

    // 主题切换
    document.querySelectorAll("#themeSwitcher .theme-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.themeVal;
        syncStudioInputs();
        renderInvitation();
      });
    });

    // 语言切换
    document.querySelectorAll("#langSwitcher .theme-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.langVal;
        syncStudioInputs();
        renderInvitation();
      });
    });

    // 顶部舞台按钮
    $("btnReplayEnvelope").addEventListener("click", resetEnvelope);
    $("btnSkipEnvelope").addEventListener("click", () => {
      $("envelopeStage").classList.add("opened");
      $("inviteScroll").classList.add("revealed");
      triggerScrollReveal();
    });
    $("btnRecordMode").addEventListener("click", (e) => {
      const active = $("phoneFrame").classList.toggle("record-mode");
      e.target.classList.toggle("active", active);
    });

    // 本地图片压缩转 DataURL（导出单文件离线不裂图）
    $("btnUploadHero").addEventListener("click", () => $("fileHeroInput").click());
    $("fileHeroInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      compressImageToDataUrl(file, 1200, 0.82).then((dataUrl) => {
        state.media.heroImage = dataUrl;
        $("inHeroImg").value = dataUrl.slice(0, 64) + "... (已内嵌)";
        renderInvitation();
      });
    });

    // 批量替换画廊照片（最多 4 张，自动压缩内嵌）
    const btnGal = $("btnUploadGallery");
    const fileGal = $("fileGalleryInput");
    if (btnGal && fileGal) {
      btnGal.addEventListener("click", () => fileGal.click());
      fileGal.addEventListener("change", async (e) => {
        const files = Array.from(e.target.files || []).slice(0, 4);
        if (!files.length) return;
        const urls = await Promise.all(files.map((f) => compressImageToDataUrl(f, 960, 0.8)));
        urls.forEach((url, idx) => {
          if (state.media.gallery[idx]) {
            state.media.gallery[idx].url = url;
          } else {
            state.media.gallery.push({
              url,
              caption: { zh: `定格瞬间 0${idx + 1}`, en: `Moment 0${idx + 1}` }
            });
          }
        });
        renderInvitation();
      });
    }

    // 导出 / 导入 JSON 配置
    $("btnExportJson").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      triggerDownload(blob, `wedding-config-${slugify(state.couple.monogram)}.json`);
    });

    $("btnImportJson").addEventListener("click", () => $("fileJsonInput").click());
    $("fileJsonInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          Object.assign(state, parsed, { studioMode: true });
          syncStudioInputs();
          renderInvitation();
        } catch {
          alert("JSON 格式无效，请检查配置文件。");
        }
      };
      reader.readAsText(file);
    });

    // 一键导出客户专属纯净单文件 HTML（零服务器直接部署交付）
    $("btnExportHtml").addEventListener("click", exportStandaloneHtml);
  }

  async function exportStandaloneHtml() {
    try {
      const [cssText, jsText] = await Promise.all([
        fetch("./styles.css").then((r) => r.text()),
        fetch("./app.js").then((r) => r.text())
      ]);

      const clientConfig = JSON.parse(JSON.stringify(state));
      clientConfig.studioMode = false;

      // 克隆当前页面 DOM，剥离工作台面板与舞台工具栏
      const phoneHtml = $("phoneFrame").outerHTML
        .replace(/class="phone-frame[^"]*"/, `class="phone-frame"`)
        .replace(/class="envelope-stage opened"/, `class="envelope-stage"`)
        .replace(/class="envelope-3d-wrap is-opening"/, `class="envelope-3d-wrap"`);

      const safeConfigJson = JSON.stringify(clientConfig).replace(/<\/script>/gi, "<\\/script>");
      const safeJs = jsText.replace(/<\/script>/gi, "<\\/script>");

      const standalone = `<!DOCTYPE html>
<html lang="${clientConfig.lang === "en" ? "en" : "zh-CN"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>${escapeHtml(pick(clientConfig.couple.groom))} & ${escapeHtml(pick(clientConfig.couple.bride))} · Wedding Invitation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Noto+Serif+SC:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>${cssText}</style>
</head>
<body>
  <div id="appShell" class="app-shell pure-mode">
    <main class="preview-stage">
      ${phoneHtml}
    </main>
  </div>
  <script>window.DEFAULT_WEDDING_CONFIG = ${safeConfigJson};<\/script>
  <script>${safeJs}<\/script>
</body>
</html>`;

      const blob = new Blob([standalone], { type: "text/html;charset=utf-8" });
      triggerDownload(blob, `invitation-${slugify(clientConfig.couple.monogram)}.html`);
    } catch (err) {
      alert("导出单文件请通过本地 HTTP 服务打开（例如 python -m http.server 8765），避免浏览器 file:// 跨域限制。");
    }
  }

  function compressImageToDataUrl(file, maxWidth, quality) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function slugify(str) {
    return String(str || "wedding")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "wedding";
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(s) {
    return escapeHtml(s).replace(/'/g, "&#39;");
  }

  /* ==================== 全局事件初始化 ==================== */
  function init() {
    loadWishes();
    renderInvitation();
    syncStudioInputs();
    bindStudioControls();
    startCountdown();
    initParticles();

    // 3D 信封点击破封
    $("envelope3d").addEventListener("click", () => openEnvelope(true));
    $("envelope3d").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openEnvelope(true);
    });

    // 悬浮语言切换 & 音乐开关
    $("btnToggleLang").addEventListener("click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      syncStudioInputs();
      renderInvitation();
    });
    $("btnToggleMusic").addEventListener("click", () => MusicEngine.toggle());

    // 灯箱点击关闭
    $("lightbox").addEventListener("click", () => $("lightbox").classList.remove("open"));

    // RSVP 表单提交
    $("rsvpForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const t = I18N[state.lang];
      const payload = {
        name: $("rsvpName").value.trim(),
        status: $("rsvpStatus").value,
        guests: Number($("rsvpGuests").value),
        message: $("rsvpMessage").value.trim(),
        time: "Just now"
      };
      if (!payload.name) return;

      wishes.unshift(payload);
      saveWishes();
      renderWishes();

      if (state.rsvp.webhookUrl && state.rsvp.webhookUrl.trim()) {
        try {
          await fetch(state.rsvp.webhookUrl.trim(), {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload)
          });
          $("rsvpFeedback").textContent = t.rsvpOkWebhook;
        } catch {
          $("rsvpFeedback").textContent = t.rsvpErr;
        }
      } else {
        $("rsvpFeedback").textContent = t.rsvpOkLocal;
      }

      $("rsvpForm").reset();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
