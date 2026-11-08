/* ============================================================
   银火秘典 · 动效升级层
   GSAP + ScrollTrigger（CDN）+ Three.js（CDN）
   特性：加载遮罩 / 页面转场 / 粒子星尘 / 滚动叙事 / 悬停微交互 / 特效开关面板
   ============================================================ */
(function () {
  "use strict";

  var STORE_KEY = "fx-settings-v1";
  var CDN = {
    gsap: "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js",
    st: "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js",
    three: "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"
  };

  /* ---------- 设置：读取/保存 ---------- */
  var settings = { master: true, particles: true, scrollFx: true, curtain: true, hoverFx: true };
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved) {
      for (var k in settings) {
        if (typeof saved[k] === "boolean") settings[k] = saved[k];
      }
    }
  } catch (e) { /* ignore */ }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) { /* ignore */ }
  }

  function applyMasterClass() {
    var on = settings.master && !reduceMotion;
    document.documentElement.classList.toggle("fx-on", on);
  }
  applyMasterClass();

  /* ---------- 加载遮罩（尽早注入，避免白屏） ---------- */
  var loader = document.createElement("div");
  loader.className = "fx-loader";
  loader.setAttribute("aria-hidden", "true");
  loader.innerHTML =
    '<svg class="fx-loader__sigil" viewBox="0 0 120 120" fill="none" stroke="currentColor">' +
    '<circle cx="60" cy="60" r="56" stroke-opacity=".35"/>' +
    '<circle cx="60" cy="60" r="44" stroke-opacity=".55" stroke-dasharray="2 6"/>' +
    '<g class="fx-runes" stroke-opacity=".8">' +
    '<path d="M60 8l3 8-3 8-3-8z" fill="currentColor" stroke="none"/>' +
    '<path d="M60 112l3-8-3-8-3 8z" fill="currentColor" stroke="none"/>' +
    '<path d="M8 60l8-3 8 3-8 3z" fill="currentColor" stroke="none"/>' +
    '<path d="M112 60l-8 3-8-3 8-3z" fill="currentColor" stroke="none"/>' +
    "</g>" +
    '<circle cx="60" cy="60" r="6" fill="currentColor" stroke="none"/>' +
    "</svg>" +
    '<div class="fx-loader__bar"><span></span></div>' +
    '<div class="fx-loader__word">SILVER FIRE</div>';
  if (reduceMotion || !settings.master) {
    // 遮罩只做极短过渡，不阻塞
    loader.style.transitionDuration = "0.2s";
  }
  document.documentElement.appendChild(loader);

  var barSpan = loader.querySelector(".fx-loader__bar span");
  var progress = 0;
  function setProgress(p) {
    progress = Math.max(progress, p);
    if (barSpan) barSpan.style.width = (progress * 100).toFixed(0) + "%";
  }
  setProgress(0.05);

  function hideLoader() {
    setProgress(1);
    setTimeout(function () {
      loader.classList.add("is-done");
      setTimeout(function () { loader.remove(); }, 800);
    }, reduceMotion ? 60 : 350);
  }

  // 保险丝：最长 6 秒强制揭幕
  var loaderFuse = setTimeout(hideLoader, 6000);

  /* ---------- 脚本加载器 ---------- */
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("load fail: " + src)); };
      document.head.appendChild(s);
    });
  }

  /* ---------- 特效开关面板 ---------- */
  function buildPanel() {
    var switchBtn = document.createElement("button");
    switchBtn.className = "fx-switch" + (settings.master ? "" : " is-off");
    switchBtn.type = "button";
    switchBtn.setAttribute("aria-label", "特效设置");
    switchBtn.setAttribute("aria-expanded", "false");
    switchBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"/>' +
      '<circle cx="12" cy="12" r="4.5" stroke-dasharray="2 3"/>' +
      '<path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>' +
      "</svg>";

    var panel = document.createElement("div");
    panel.className = "fx-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "特效设置");

    function row(key, label, desc) {
      return (
        '<div class="fx-panel__row"><span>' + label + "<small>" + desc + "</small></span>" +
        '<button type="button" class="fx-toggle' + (settings[key] ? " is-on" : "") +
        '" data-fx="' + key + '" role="switch" aria-checked="' + settings[key] + '" aria-label="' + label + '"></button></div>'
      );
    }

    panel.innerHTML =
      '<h2 class="fx-panel__title">✦ 特效设置</h2>' +
      row("master", "总开关", "一键开/关全部增强特效") +
      row("particles", "粒子星尘", "3D 背景粒子与银火尘埃") +
      row("scrollFx", "滚动叙事", "视差滚动与逐段点亮") +
      row("curtain", "页面转场", "页面切换时的符文幕布") +
      row("hoverFx", "悬停微光", "卡片与按钮的悬停反馈") +
      '<p class="fx-panel__hint">设置会自动保存在本机浏览器中。</p>';

    document.body.appendChild(switchBtn);
    document.body.appendChild(panel);

    function openPanel() {
      panel.classList.add("is-open");
      switchBtn.setAttribute("aria-expanded", "true");
    }
    function closePanel() {
      panel.classList.remove("is-open");
      switchBtn.setAttribute("aria-expanded", "false");
    }
    switchBtn.addEventListener("click", function () {
      panel.classList.contains("is-open") ? closePanel() : openPanel();
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closePanel();
    });
    document.addEventListener("click", function (ev) {
      if (!panel.contains(ev.target) && !switchBtn.contains(ev.target)) closePanel();
    });

    panel.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-fx]");
      if (!btn) return;
      var key = btn.getAttribute("data-fx");
      if (key === "master") {
        settings.master = !settings.master;
        switchBtn.classList.toggle("is-off", !settings.master);
      } else {
        settings[key] = !settings[key];
      }
      btn.classList.toggle("is-on", settings[key]);
      btn.setAttribute("aria-checked", String(settings[key]));
      saveSettings();
      applyMasterClass();
      applyRuntime();
    });
  }

  /* ---------- 运行时应用（开关变化时调用） ---------- */
  var particlesApi = null;   // { start, stop }
  var stCreated = false;     // ScrollTrigger 是否已创建过

  function applyRuntime() {
    var fxOn = settings.master && !reduceMotion;
    document.documentElement.classList.toggle("fx-on", fxOn);

    if (particlesApi) {
      if (fxOn && settings.particles) particlesApi.start();
      else particlesApi.stop();
    }

    if (window.ScrollTrigger) {
      if (fxOn && settings.scrollFx) {
        window.ScrollTrigger.getAll().forEach(function (t) { t.enable(); });
      } else {
        window.ScrollTrigger.getAll().forEach(function (t) { t.disable(); });
      }
    }
  }

  /* ---------- Three.js 粒子星尘 ---------- */
  function initParticles() {
    var canvas = document.createElement("canvas");
    canvas.className = "fx-particles";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var renderer, scene, camera, layers = [], rafId = null, running = false, clock = 0;
    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    // 柔光星点贴图：径向渐变圆，中心亮核 + 柔和衰减光晕（写实星光的关键）
    function makeStarTexture() {
      var size = 64;
      var cv = document.createElement("canvas");
      cv.width = cv.height = size;
      var ctx = cv.getContext("2d");
      var g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.18, "rgba(255,255,255,0.85)");
      g.addColorStop(0.42, "rgba(255,255,255,0.22)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      var tex = new THREE.CanvasTexture(cv);
      tex.needsUpdate = true;
      return tex;
    }

    function build() {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      scene = new THREE.Scene();
      // 轻微雾效拉开远近层次
      scene.fog = new THREE.FogExp2(0x06070a, 0.022);
      camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
      camera.position.z = 10;

      var starTex = makeStarTexture();

      /* 三层景深星场：远层小而密（冷白）、中层中速、近层大而疏（混入暖金巨星）
         每层独立转速与闪烁相位，叠加出真实星空的层次感 */
      function makeLayer(cfg) {
        var geo = new THREE.BufferGeometry();
        var pos = new Float32Array(cfg.count * 3);
        var phase = new Float32Array(cfg.count);
        for (var i = 0; i < cfg.count; i++) {
          // 星星分布在一个宽扁的空中区域，避免边缘密集
          pos[i * 3] = (Math.random() - 0.5) * 46;
          pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
          pos[i * 3 + 2] = -Math.random() * cfg.depth - cfg.zOffset;
          phase[i] = Math.random() * Math.PI * 2;
        }
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

        var mat = new THREE.PointsMaterial({
          color: cfg.color,
          size: cfg.size,
          map: starTex,
          transparent: true,
          opacity: cfg.opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
          fog: true
        });
        var pts = new THREE.Points(geo, mat);
        pts.userData = {
          speed: cfg.speed,
          baseOpacity: cfg.opacity,
          twinkleAmp: cfg.twinkleAmp,
          twinkleSpeed: cfg.twinkleSpeed,
          geo: geo,
          mat: mat,
          phase: phase
        };
        return pts;
      }

      layers = [
        // 银河薄雾：超远 + 超小 + 低透明度，铺出底色层次（写实星空的"雾感"来源）
        makeLayer({ count: 1600, color: 0x9db8d8, size: 0.045, depth: 75, zOffset: 30, opacity: 0.32, speed: 0.0018, twinkleAmp: 0.12, twinkleSpeed: 0.35 }),
        // 远景：细小密集的冷白星海
        makeLayer({ count: 950, color: 0xbfd9f2, size: 0.075, depth: 55, zOffset: 18, opacity: 0.5, speed: 0.0035, twinkleAmp: 0.18, twinkleSpeed: 0.5 }),
        // 中景：主体星尘，稍亮稍大
        makeLayer({ count: 420, color: 0xd8ecff, size: 0.14, depth: 40, zOffset: 8, opacity: 0.72, speed: 0.008, twinkleAmp: 0.3, twinkleSpeed: 0.85 }),
        // 近景：稀疏大星 + 少量暖金巨星（呼应用户界面烬金点缀）
        makeLayer({ count: 90, color: 0xa8dcff, size: 0.26, depth: 26, zOffset: 2, opacity: 0.85, speed: 0.016, twinkleAmp: 0.42, twinkleSpeed: 1.3 }),
        makeLayer({ count: 34, color: 0xe3b269, size: 0.2, depth: 30, zOffset: 4, opacity: 0.55, speed: 0.011, twinkleAmp: 0.35, twinkleSpeed: 0.7 })
      ];
      layers.forEach(function (p) { scene.add(p); });

      window.addEventListener("resize", onResize);
      window.addEventListener("pointermove", onPointer, { passive: true });
    }

    function onResize() {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function onPointer(ev) {
      mouse.tx = (ev.clientX / window.innerWidth - 0.5) * 0.6;
      mouse.ty = (ev.clientY / window.innerHeight - 0.5) * 0.4;
    }

    function tick() {
      if (!running) return;
      clock += 0.016;
      mouse.x += (mouse.tx - mouse.x) * 0.025;
      mouse.y += (mouse.ty - mouse.y) * 0.025;
      // 视差系数按层递增：近层动得多，远层稳，模拟真实透视
      layers.forEach(function (pts, idx) {
        var d = pts.userData;
        pts.rotation.y += d.speed * 0.01;
        // 每层整体呼吸闪烁（相位错开），叠加出星空闪烁感
        d.mat.opacity = d.baseOpacity * (1 - d.twinkleAmp * 0.5 + d.twinkleAmp * 0.5 * Math.sin(clock * d.twinkleSpeed + idx * 2.1));
      });
      camera.position.x = mouse.x * 1.4;
      camera.position.y = -mouse.y * 0.9;
      camera.lookAt(0, 0, -20);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    }

    build();

    particlesApi = {
      start: function () {
        if (running) return;
        running = true;
        canvas.classList.add("is-ready");
        tick();
      },
      stop: function () {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        canvas.classList.remove("is-ready");
      }
    };
  }

  /* ---------- GSAP：滚动叙事 + 转场 ---------- */
  function initGsap() {
    var gsap = window.gsap;
    gsap.registerPlugin(ScrollTrigger);

    // 滚动叙事：data-reveal 元素升级为 GSAP 时间轴入场
    if (settings.scrollFx) {
      Array.prototype.forEach.call(document.querySelectorAll("[data-reveal]"), function (el, i) {
        gsap.fromTo(el,
          { opacity: 0, y: 44 },
          {
            opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay: (i % 4) * 0.06,
            scrollTrigger: { trigger: el, start: "top 86%", once: true }
          });
      });

      // 大标题逐字：data-split 已被原脚本拆字，这里对字符容器做级联
      Array.prototype.forEach.call(document.querySelectorAll(".section__title.split"), function (el) {
        var chars = el.querySelectorAll(".char__in");
        if (!chars.length) return;
        gsap.fromTo(chars,
          { opacity: 0, y: 18, rotateX: -50 },
          {
            opacity: 1, y: 0, rotateX: 0, duration: 0.55, ease: "back.out(1.6)", stagger: 0.028,
            scrollTrigger: { trigger: el, start: "top 88%", once: true }
          });
      });

      // 数字计数器：data-count 由原脚本处理；这里加一个滚动触发的发光强调
      Array.prototype.forEach.call(document.querySelectorAll(".stat-card"), function (el) {
        gsap.fromTo(el,
          { scale: 0.94, opacity: 0 },
          {
            scale: 1, opacity: 1, duration: 0.7, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true }
          });
      });

      // 时间线条目（deeds 页）
      Array.prototype.forEach.call(document.querySelectorAll(".deed-item"), function (el) {
        gsap.fromTo(el,
          { opacity: 0, x: -36 },
          {
            opacity: 1, x: 0, duration: 0.75, ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true }
          });
      });

      // Hero 法阵：呼吸 + 微视差（仅主页有 #sigil）
      var sigil = document.getElementById("sigil");
      if (sigil) {
        gsap.to(sigil, {
          yPercent: 10, ease: "none",
          scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true }
        });
      }

      ScrollTrigger.refresh();
      stCreated = true;
    }

    // Hero 入场编排（揭幕后）
    if (!reduceMotion) {
      var copy = document.querySelector(".hero__copy");
      if (copy) {
        gsap.fromTo(copy.children,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.09, ease: "power3.out", delay: 0.15 });
      }
    }
  }

  /* ---------- 页面切换转场 ---------- */
  function initCurtain() {
    var curtain = document.createElement("div");
    curtain.className = "fx-curtain";
    curtain.setAttribute("aria-hidden", "true");
    curtain.innerHTML =
      '<div class="fx-curtain__wipes">' +
      "<i></i><i></i><i></i><i></i><i></i></div>" +
      '<svg class="fx-curtain__mark" viewBox="0 0 120 120" fill="none" stroke="currentColor">' +
      '<circle cx="60" cy="60" r="52" stroke-opacity=".4"/>' +
      '<circle cx="60" cy="60" r="38" stroke-opacity=".6" stroke-dasharray="2 5"/>' +
      '<circle cx="60" cy="60" r="5" fill="currentColor" stroke="none"/>' +
      "</svg>";
    document.body.appendChild(curtain);
    var wipes = curtain.querySelectorAll(".fx-curtain__wipes i");
    var mark = curtain.querySelector(".fx-curtain__mark");
    var tl = null;

    function playAndGo(href) {
      if (tl) return;
      tl = window.gsap.timeline({
        onComplete: function () { window.location.href = href; }
      });
      tl.set(curtain, { opacity: 1 })
        .set(curtain, { className: "fx-curtain is-covering" })
        .to(wipes, { scaleY: 1, duration: 0.45, ease: "power3.inOut", stagger: 0.06 })
        .fromTo(mark, { opacity: 0, scale: 0.7, rotate: -90 },
          { opacity: 0.9, scale: 1, rotate: 0, duration: 0.5, ease: "power2.out" }, "-=0.2")
        .to({}, { duration: 0.15 }); // 停顿一拍再跳
    }

    document.addEventListener("click", function (ev) {
      if (!settings.master || !settings.curtain || reduceMotion) return;
      var a = ev.target.closest("a[href]");
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;
      if (a.target === "_blank" || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      // 仅本站 .html 页面之间转场
      if (!/\.html(#.*)?$/.test(href)) return;
      ev.preventDefault();
      playAndGo(href);
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    setProgress(0.35);
    var jobs = [
      loadScript(CDN.gsap),
      loadScript(CDN.three)
    ];
    Promise.all(jobs)
      .then(function () {
        setProgress(0.75);
        return loadScript(CDN.st);
      })
      .then(function () {
        setProgress(0.9);
        try { initGsap(); } catch (e) { /* 动效失败不影响内容 */ }
        try { initCurtain(); } catch (e) { /* ignore */ }
      })
      .catch(function () {
        // CDN 失败：静默降级，仅保留原生动效
      })
      .then(function () {
        try {
          if (window.THREE && settings.master && !reduceMotion) {
            initParticles();
            if (settings.particles) particlesApi.start();
          }
        } catch (e) { /* ignore */ }
        buildPanel();
        setProgress(1);
        clearTimeout(loaderFuse);
        hideLoader();
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
