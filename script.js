(function () {
  "use strict";

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fineQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  var nav = document.getElementById("nav");
  var progressBar = document.getElementById("progressBar");
  var navToggle = document.getElementById("navToggle");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var railLinks = Array.prototype.slice.call(document.querySelectorAll(".rail a"));
  var hero = document.getElementById("hero");
  var heroCanvas = document.getElementById("starfield");
  var heroGlow = document.querySelector(".hero__glow");
  var heroCopy = document.querySelector(".hero__copy");
  var heroVisual = document.querySelector(".hero__visual");
  var marquee = document.querySelector(".marquee");
  var timeline = document.querySelector(".timeline");
  var footerWord = document.querySelector(".footer__word");
  var projectEls = Array.prototype.slice.call(document.querySelectorAll(".project"));

  function splitHeading(el) {
    var text = el.textContent;
    el.setAttribute("aria-label", text);
    el.classList.add("split");
    el.textContent = "";
    Array.prototype.forEach.call(text, function (ch, index) {
      var outer = document.createElement("span");
      outer.className = "char";
      outer.setAttribute("aria-hidden", "true");
      var inner = document.createElement("span");
      inner.className = "char__in";
      inner.style.setProperty("--i", String(index));
      inner.textContent = ch === " " ? "\u00A0" : ch;
      outer.appendChild(inner);
      el.appendChild(outer);
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-split]"), splitHeading);

  function updateScrollUi() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      progressBar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    }
    if (!nav) return;
    nav.classList.toggle("is-scrolled", y > 20);
    if (reduceQuery.matches) {
      nav.classList.remove("is-hidden");
      return;
    }
    if (y > 360 && y > lastNavY + 1) {
      nav.classList.add("is-hidden");
    } else if (y < lastNavY - 1 || y < 120 || nav.classList.contains("is-open")) {
      nav.classList.remove("is-hidden");
    }
    lastNavY = y;
  }

  function updateMotion() {
    var y = window.scrollY || window.pageYOffset || 0;
    var vh = window.innerHeight;

    if (reduceQuery.matches) {
      if (heroCopy) heroCopy.style.transform = "";
      if (heroVisual) heroVisual.style.transform = "";
      if (heroCanvas) heroCanvas.style.opacity = "";
      if (footerWord) footerWord.style.transform = "";
      if (timeline) timeline.style.setProperty("--grow", "1");
      projectEls.forEach(function (project) {
        var sig = project.querySelector(".project__sigil");
        if (sig) sig.style.setProperty("--py", "0px");
      });
      return;
    }

    if (hero && y < vh * 1.2) {
      if (heroCopy) heroCopy.style.transform = "translate3d(0," + (y * 0.16).toFixed(1) + "px,0)";
      if (heroVisual) heroVisual.style.transform = "translate3d(0," + (y * 0.07).toFixed(1) + "px,0)";
      if (heroCanvas) heroCanvas.style.opacity = String(Math.max(0, 1 - y / (vh * 0.85)));
    } else {
      if (heroCopy) heroCopy.style.transform = "";
      if (heroVisual) heroVisual.style.transform = "";
      if (heroCanvas) heroCanvas.style.opacity = "0";
    }

    if (timeline) {
      var tr = timeline.getBoundingClientRect();
      var progress = tr.height > 0 ? (vh * 0.82 - tr.top) / tr.height : 1;
      progress = Math.max(0, Math.min(1, progress));
      timeline.style.setProperty("--grow", progress.toFixed(3));
      Array.prototype.forEach.call(timeline.querySelectorAll(".timeline__item"), function (item) {
        var point = (item.offsetTop + item.offsetHeight * 0.25) / Math.max(timeline.scrollHeight, 1);
        item.classList.toggle("is-lit", point <= progress + 0.015);
      });
    }

    projectEls.forEach(function (project) {
      var sig = project.querySelector(".project__sigil");
      if (!sig) return;
      var r = project.getBoundingClientRect();
      if (r.bottom < -120 || r.top > vh + 120) return;
      var t = (r.top + r.height / 2 - vh / 2) / vh;
      t = Math.max(-1, Math.min(1, t));
      sig.style.setProperty("--py", (t * -20).toFixed(1) + "px");
    });

    if (footerWord) {
      var fr = footerWord.getBoundingClientRect();
      var ft = (fr.top + fr.height / 2 - vh / 2) / vh;
      ft = Math.max(-1.5, Math.min(1.5, ft));
      footerWord.style.transform = "translate3d(" + (-ft * 46).toFixed(1) + "px,0,0)";
    }
  }

  function updateMarquee() {
    if (!marquee) return;
    if (reduceQuery.matches) {
      marquee.style.transform = "";
      return;
    }
    var y = window.scrollY || window.pageYOffset || 0;
    var delta = y - lastMarqueeY;
    lastMarqueeY = y;
    var skew = Math.max(-4, Math.min(4, delta * 0.12));
    marquee.style.transform = Math.abs(skew) > 0.05 ? "skewX(" + skew.toFixed(2) + "deg)" : "";
    clearTimeout(marqueeIdle);
    marqueeIdle = setTimeout(function () {
      marquee.style.transform = "";
    }, 140);
  }

  var lastNavY = 0;
  var lastMarqueeY = 0;
  var marqueeIdle = null;

  var scrollQueued = false;
  window.addEventListener(
    "scroll",
    function () {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(function () {
        updateScrollUi();
        updateMotion();
        updateMarquee();
        scrollQueued = false;
      });
    },
    { passive: true }
  );
  updateScrollUi();
  updateMotion();

  var motionResize = null;
  window.addEventListener("resize", function () {
    clearTimeout(motionResize);
    motionResize = setTimeout(function () {
      updateMotion();
      updateScrollUi();
    }, 150);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      updateMotion();
    });
  }

  function closeMenu() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "打开菜单");
    document.body.classList.remove("is-locked");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
      document.body.classList.toggle("is-locked", open);
      if (open) nav.classList.remove("is-hidden");
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 880) closeMenu();
    });
  }

  function setActiveSection(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-nav") === id);
    });
    railLinks.forEach(function (link) {
      var active = link.getAttribute("data-rail") === id;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      spy.observe(section);
    });
  }

  var skillPcts = Array.prototype.slice.call(document.querySelectorAll(".skill__pct"));
  skillPcts.forEach(function (el) {
    var value = parseInt(el.textContent, 10);
    if (!isNaN(value)) el.setAttribute("data-pct", String(value));
  });

  var skillsAnimated = false;
  function animateSkillPercents() {
    if (skillsAnimated) return;
    skillsAnimated = true;
    skillPcts.forEach(function (el, index) {
      var target = Number(el.getAttribute("data-pct"));
      if (isNaN(target)) return;
      if (reduceQuery.matches) {
        el.textContent = target + "%";
        return;
      }
      setTimeout(function () {
        var start = null;
        function step(now) {
          if (start === null) start = now;
          var t = Math.min((now - start) / 1100, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased) + "%";
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = target + "%";
          }
        }
        requestAnimationFrame(step);
      }, index * 70);
    });
  }

  var revealTargets = Array.prototype.slice.call(
    document.querySelectorAll("[data-reveal], [data-reveal-group]")
  );

  if (!("IntersectionObserver" in window) || reduceQuery.matches) {
    revealTargets.forEach(function (el) {
      el.classList.add("is-visible");
    });
    animateSkillPercents();
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            if (entry.target.classList.contains("skills")) animateSkillPercents();
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  counters.forEach(function (el) {
    var target = Number(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var finalText = target + suffix;
    el.textContent = finalText;

    if (reduceQuery.matches || !("IntersectionObserver" in window) || isNaN(target)) return;

    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          countObserver.disconnect();
          var start = performance.now() + (el.closest(".hero") ? 700 : 0);
          var duration = 1500;
          function step(now) {
            var t = Math.max(0, Math.min((now - start) / duration, 1));
            var eased = 1 - Math.pow(1 - t, 4);
            el.textContent = Math.round(target * eased) + suffix;
            if (t < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = finalText;
            }
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.6 }
    );
    countObserver.observe(el);
  });

  function decodeText(el, delay) {
    var finalText = el.textContent.trim();
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*<>/\\|+";
    var totalFrames = 18;
    var frame = 0;
    setTimeout(function () {
      var timer = setInterval(function () {
        frame += 1;
        var reveal = Math.floor((frame / totalFrames) * finalText.length);
        var out = "";
        for (var i = 0; i < finalText.length; i++) {
          var ch = finalText.charAt(i);
          if (ch === " ") {
            out += " ";
          } else if (i < reveal) {
            out += ch;
          } else {
            out += glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          }
        }
        el.textContent = out;
        if (frame >= totalFrames) {
          clearInterval(timer);
          el.textContent = finalText;
        }
      }, 42);
    }, delay);
  }

  var heroTitles = Array.prototype.slice.call(
    document.querySelectorAll(".hero__title, .page-hero__title")
  );
  var decodeBase = document.querySelector(".intro") ? 950 : 320;
  heroTitles.forEach(function (heroTitle) {
    var titleLines = heroTitle.querySelectorAll("[data-decode]");
    if (!titleLines.length) return;
    var label = [];
    Array.prototype.forEach.call(titleLines, function (line) {
      label.push(line.textContent);
    });
    heroTitle.setAttribute("aria-label", label.join(" "));
    if (reduceQuery.matches) return;
    Array.prototype.forEach.call(titleLines, function (line, index) {
      decodeText(line, decodeBase + index * 160);
    });
  });

  if (fineQuery.matches && !reduceQuery.matches) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-magnet]"), function (el) {
      el.addEventListener("pointermove", function (event) {
        var rect = el.getBoundingClientRect();
        var x = (event.clientX - rect.left - rect.width / 2) / rect.width;
        var y = (event.clientY - rect.top - rect.height / 2) / rect.height;
        el.style.transform =
          "translate(" + (x * 7).toFixed(2) + "px," + (y * 7).toFixed(2) + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-spotlight]"), function (card) {
    card.addEventListener("pointermove", function (event) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", event.clientX - rect.left + "px");
      card.style.setProperty("--my", event.clientY - rect.top + "px");
    });
  });

  var sigil = document.getElementById("sigil");
  if (hero && sigil && fineQuery.matches && !reduceQuery.matches) {
    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      sigil.style.transform =
        "rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg)";
    });
    hero.addEventListener("pointerleave", function () {
      sigil.style.transform = "";
    });
  }

  if (hero && heroGlow && fineQuery.matches && !reduceQuery.matches) {
    hero.addEventListener(
      "pointermove",
      function (event) {
        var rect = hero.getBoundingClientRect();
        heroGlow.style.setProperty("--gx", (event.clientX - rect.left).toFixed(0) + "px");
        heroGlow.style.setProperty("--gy", (event.clientY - rect.top).toFixed(0) + "px");
        heroGlow.classList.add("is-on");
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", function () {
      heroGlow.classList.remove("is-on");
    });
  }

  if (fineQuery.matches && !reduceQuery.matches) {
    projectEls.forEach(function (project) {
      var visual = project.querySelector(".project__visual");
      if (!visual) return;
      visual.addEventListener("pointermove", function (event) {
        var rect = visual.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        visual.style.transform =
          "perspective(900px) rotateX(" +
          (-y * 10).toFixed(2) +
          "deg) rotateY(" +
          (x * 12).toFixed(2) +
          "deg)";
      });
      visual.addEventListener("pointerleave", function () {
        visual.style.transform = "";
      });
    });
  }

  function initCursor() {
    if (!fineQuery.matches || reduceQuery.matches) return;
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "cursor cursor--dot";
    ring.className = "cursor cursor--ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    document.documentElement.classList.add("has-cursor");

    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;
    var ringX = targetX;
    var ringY = targetY;
    var active = false;

    function loop() {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      ring.style.setProperty("--x", (ringX - 19).toFixed(2) + "px");
      ring.style.setProperty("--y", (ringY - 19).toFixed(2) + "px");
      requestAnimationFrame(loop);
    }

    window.addEventListener(
      "pointermove",
      function (event) {
        targetX = event.clientX;
        targetY = event.clientY;
        dot.style.setProperty("--x", (targetX - 3).toFixed(2) + "px");
        dot.style.setProperty("--y", (targetY - 3).toFixed(2) + "px");
        if (!active) {
          active = true;
          document.documentElement.classList.add("cursor-on");
        }
      },
      { passive: true }
    );

    document.addEventListener("pointerover", function (event) {
      var target = event.target;
      if (!target.closest) return;
      var interactive = target.closest("a, button, input, textarea, label, .project__visual");
      var textField = target.closest("input, textarea");
      document.documentElement.classList.toggle("cursor-hover", Boolean(interactive));
      document.documentElement.classList.toggle("cursor-text", Boolean(textField));
    });

    document.documentElement.addEventListener("mouseleave", function () {
      document.documentElement.classList.remove("cursor-on");
    });
    document.documentElement.addEventListener("mouseenter", function () {
      if (active) document.documentElement.classList.add("cursor-on");
    });

    loop();
  }

  initCursor();

  function initStarfield() {
    if (!heroCanvas || !hero) return;
    var ctx = heroCanvas.getContext("2d");
    if (!ctx) return;

    var stars = [];
    var sparks = [];
    var meteors = [];
    var width = 1;
    var height = 1;
    var raf = null;
    var running = false;
    var heroVisible = true;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pointer = { x: 0, y: 0, active: false };
    var lastSpark = 0;
    var nextMeteor = performance.now() + 2200;

    function buildStars() {
      var count = Math.round(Math.min(150, Math.max(50, (width * height) / 15000)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.3 + 0.3,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          a: Math.random() * 0.45 + 0.18,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      var rect = heroCanvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    }

    function drawSparks() {
      ctx.globalCompositeOperation = "lighter";
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.98;
        s.vy *= 0.98;
        s.life -= 0.018;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.4 * s.life + 0.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(168, 220, 255, " + (s.life * 0.8).toFixed(3) + ")";
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function drawMeteors(now) {
      if (now > nextMeteor) {
        nextMeteor = now + 2600 + Math.random() * 3400;
        meteors.push({
          x: width * 0.2 + Math.random() * width * 0.8,
          y: -30,
          vx: -(1.4 + Math.random() * 1.6),
          vy: 1.8 + Math.random() * 1.4,
          life: 1
        });
      }
      for (var i = meteors.length - 1; i >= 0; i--) {
        var m = meteors[i];
        m.x += m.vx * 4;
        m.y += m.vy * 4;
        m.life -= 0.012;
        if (m.life <= 0 || m.y > height + 60 || m.x < -80) {
          meteors.splice(i, 1);
          continue;
        }
        var tailX = m.x - m.vx * 18;
        var tailY = m.y - m.vy * 18;
        var grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
        grad.addColorStop(0, "rgba(168, 220, 255, 0)");
        grad.addColorStop(1, "rgba(225, 243, 255, " + (0.8 * m.life).toFixed(3) + ")");
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(m.x, m.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, " + (0.9 * m.life).toFixed(3) + ")";
        ctx.fill();
      }
    }

    function draw(now) {
      ctx.clearRect(0, 0, width, height);
      var length = stars.length;
      var i;
      var j;

      for (i = 0; i < length; i++) {
        var s = stars[i];
        s.x += s.vx;
        s.y += s.vy;

        if (pointer.active) {
          var dx = pointer.x - s.x;
          var dy = pointer.y - s.y;
          var d2 = dx * dx + dy * dy;
          if (d2 < 18000 && d2 > 4) {
            var d = Math.sqrt(d2);
            var force = (1 - d / 135) * 0.45;
            s.x += (dx / d) * force;
            s.y += (dy / d) * force;
          }
        }

        if (s.x < -12) s.x = width + 12;
        if (s.x > width + 12) s.x = -12;
        if (s.y < -12) s.y = height + 12;
        if (s.y > height + 12) s.y = -12;

        s.phase += 0.012;
        var alpha = s.a * (0.6 + 0.4 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(196, 228, 255, " + alpha.toFixed(3) + ")";
        ctx.fill();
      }

      ctx.lineWidth = 0.6;
      for (i = 0; i < length; i++) {
        for (j = i + 1; j < length; j++) {
          var a = stars[i];
          var b = stars[j];
          var ax = a.x - b.x;
          var ay = a.y - b.y;
          if (ax > 120 || ax < -120 || ay > 120 || ay < -120) continue;
          var dist = Math.sqrt(ax * ax + ay * ay);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = "rgba(140, 195, 245, " + ((1 - dist / 120) * 0.13).toFixed(3) + ")";
            ctx.stroke();
          }
        }
      }

      drawMeteors(now);
      drawSparks();

      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (running || reduceQuery.matches || !heroVisible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(draw);
    }

    function stop() {
      running = false;
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      ctx.clearRect(0, 0, width, height);
    }

    hero.addEventListener(
      "pointermove",
      function (event) {
        var rect = heroCanvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        pointer.active = true;

        var now = performance.now();
        if (now - lastSpark > 32 && !reduceQuery.matches) {
          lastSpark = now;
          if (sparks.length > 60) sparks.shift();
          sparks.push({
            x: pointer.x + (Math.random() - 0.5) * 10,
            y: pointer.y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 0.9,
            vy: (Math.random() - 0.5) * 0.9,
            life: 1
          });
        }
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", function () {
      pointer.active = false;
    });

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        resize();
        if (!running) start();
      }, 160);
    });

    if ("IntersectionObserver" in window) {
      var visibility = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            heroVisible = entry.isIntersecting;
            if (heroVisible) {
              start();
            } else {
              stop();
            }
          });
        },
        { threshold: 0 }
      );
      visibility.observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    if (typeof reduceQuery.addEventListener === "function") {
      reduceQuery.addEventListener("change", function (event) {
        if (event.matches) {
          stop();
        } else {
          start();
        }
      });
    }

    resize();
    start();
  }

  initStarfield();

  var form = document.getElementById("contactForm");
  if (form) {
    var formStatus = document.getElementById("formStatus");
    var submitBtn = document.getElementById("submitBtn");
    var submitMarkup = submitBtn ? submitBtn.innerHTML : "";
    var rules = {
      name: function (value) {
        return value.trim().length >= 2 ? "" : "请填写至少 2 个字符的姓名";
      },
      email: function (value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? ""
          : "请填写有效的邮箱地址，例如 name@example.com";
      },
      subject: function (value) {
        return value.trim().length >= 2 ? "" : "请填写消息主题";
      },
      message: function (value) {
        return value.trim().length >= 10 ? "" : "请再多写一些，至少 10 个字符";
      }
    };
    var fields = {};

    Object.keys(rules).forEach(function (name) {
      var input = document.getElementById(name);
      var wrap = form.querySelector('[data-field="' + name + '"]');
      var error = document.getElementById("error-" + name);
      if (input && wrap && error) {
        fields[name] = { input: input, wrap: wrap, error: error };
      }
    });

    function setFieldState(name, message) {
      var field = fields[name];
      if (!field) return true;
      var invalid = Boolean(message);
      field.wrap.classList.toggle("is-invalid", invalid);
      field.input.setAttribute("aria-invalid", invalid ? "true" : "false");
      if (invalid) {
        field.error.textContent = message;
        field.error.hidden = false;
      } else {
        field.error.textContent = "";
        field.error.hidden = true;
      }
      return !invalid;
    }

    function validateField(name) {
      var field = fields[name];
      if (!field) return true;
      return setFieldState(name, rules[name](field.input.value));
    }

    Object.keys(fields).forEach(function (name) {
      var field = fields[name];
      field.input.addEventListener("blur", function () {
        validateField(name);
      });
      field.input.addEventListener("input", function () {
        if (field.wrap.classList.contains("is-invalid") && !rules[name](field.input.value)) {
          validateField(name);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.classList.remove("is-error", "is-success");
      }

      var invalid = [];
      Object.keys(rules).forEach(function (name) {
        if (!validateField(name)) invalid.push(name);
      });

      if (invalid.length) {
        if (formStatus) {
          formStatus.textContent = "请检查 " + invalid.length + " 处内容后重试。";
          formStatus.classList.add("is-error");
        }
        if (fields[invalid[0]]) fields[invalid[0]].input.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "发送中…";
      }

      setTimeout(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = submitMarkup;
        }
        form.reset();
        Object.keys(rules).forEach(function (name) {
          setFieldState(name, "");
        });
        if (formStatus) {
          formStatus.textContent = "消息已记录（演示站，暂未接入发送服务）。";
          formStatus.classList.add("is-success");
        }
      }, 900);
    });
  }

  if (typeof reduceQuery.addEventListener === "function") {
    reduceQuery.addEventListener("change", function () {
      updateMotion();
      updateScrollUi();
      updateMarquee();
    });
  }
})();
