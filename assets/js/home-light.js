// Keep the whole shot in the empty band between the heading and the archer.
(() => {
  const archer = document.querySelector(".zodiac-archer");
  if (!archer) return;
  const header = archer.parentElement;
  const sunrise = document.querySelector(".zodiac__sunrise");
  const horse = sunrise?.querySelector(".zodiac__horse");
  if (!horse) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  canvas.className = "zodiac-flight";
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const star = new Path2D("M0 -1Q.08 -.07 .8 0Q.08 .07 0 1Q-.08 .07 -.8 0Q-.08 -.07 0 -1");
  const arrow = new Path2D("M0 0L16 -5 12 -1.5H49L55 -5H66L60 0 66 5H55L49 1.5H12L16 5Z");
  const gold = ["#ff7417", "#ffc129", "#d52f26", "#ffac23", "#ffdd63"];
  const night = ["#ff6a38", "#ffd572", "#ff9770", "#ffb72f", "#fff5ae"];
  let frame;
  let resetTimer;
  let crossing;

  // The background sits below the links. Only the stationary silhouette gets a hit target.
  const runButton = document.createElement("button");
  runButton.type = "button";
  runButton.className = "zodiac-run";
  runButton.setAttribute("aria-label", document.documentElement.lang.startsWith("zh")
    ? "让赤金马跑过屏幕" : "Let the horse gallop across the screen");
  document.body.append(runButton);

  function gallop() {
    if (crossing || still.matches || !horse.animate) return;
    const atHome = horse.offsetWidth > 0;
    sunrise.classList.add("is-running");
    const width = horse.offsetWidth;
    const viewport = document.documentElement.clientWidth;
    if (!width || !viewport) {
      sunrise.classList.remove("is-running");
      return;
    }
    const size = atHome ? Math.min(width, Math.max(158, viewport * .14)) : width;
    const scale = size / width;
    const start = atHome ? 0 : -size;
    const end = viewport + size;
    const distance = end - start;
    const content = header.getBoundingClientRect();
    const ink = document.documentElement.dataset.theme === "dark" ? .34 : .46;
    const clamp = n => Math.max(0, Math.min(1, n));
    const path = [];
    // Follow a low ridge. Restore full colour in the margins outside the text.
    // One 520 ms leg cycle covers roughly 1.25 body lengths.
    for (let i = 0; i <= 60; i++) {
      const p = i / 60;
      const x = start + p * distance;
      const depart = Math.max(0, 1 - p * 5);
      const zoom = scale + (1 - scale) * depart ** 2;
      const center = x + width * zoom / 2;
      const ridge = Math.sin(Math.PI * clamp(center / viewport)) ** 2;
      const y = -size * (.06 + .38 * ridge + .08 * Math.sin(p * Math.PI * 3) ** 2);
      const edge = Math.max(content.left - center, center - content.right);
      const opacity = viewport < 1024 ? .78 : ink + (1 - ink) * clamp(edge / (size * .72));
      path.push({
        transform: `translate(${x}px, ${y * (1 - depart)}px) scale(${zoom})`,
        opacity,
      });
    }
    const run = horse.animate(path, {duration: distance / size * 520 / 1.25, fill: "both"});
    crossing = run;
    run.onfinish = () => {
      if (crossing !== run) return;
      sunrise.classList.remove("is-running");
      run.cancel();
      crossing = null;
      if (atHome) horse.animate([{opacity: 0}, {opacity: 1}], 600);
    };
  }

  function glint(x, y, radius, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    ctx.fillStyle = color;
    ctx.fill(star);
    ctx.restore();
  }

  function flight(start, end, t) {
    const distance = start.x - end.x;
    const rise = Math.min(30, distance * .3);
    const fall = end.y - start.y + rise;
    const x = p => start.x - distance * p;
    const y = p => start.y - rise * p + fall * p * p;
    const length = Math.min(1, distance / 100) * (.6 + .4 * Math.min(1, 7 * t));
    const angle = Math.atan((rise - 2 * fall * t) / distance);

    // Trace the same parabola as the tip, with fine drifting gold dust.
    ctx.save();
    for (let i = 1; i <= 36; i++) {
      const p = t - i / 90;
      if (p < 0) break;
      ctx.globalAlpha = 1 - i / 36;
      ctx.lineWidth = 4 * ctx.globalAlpha;
      ctx.strokeStyle = "#ffae23";
      ctx.beginPath();
      ctx.moveTo(x(p), y(p));
      ctx.lineTo(x(p + 1 / 90), y(p + 1 / 90));
      ctx.stroke();
      if (i % 3 === 0) glint(x(p), y(p) + Math.sin(i * 8) * i * .55, 2.7, "#f48718");
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x(t), y(t));
    ctx.rotate(angle);
    ctx.scale(length, length);
    ctx.shadowColor = "#ff952c";
    ctx.shadowBlur = 9;
    ctx.fillStyle = "#cd3620";
    ctx.strokeStyle = "#ffe694";
    ctx.lineWidth = 2;
    ctx.stroke(arrow);
    ctx.fill(arrow);
    glint(0, 0, 7, "#ffbf2e");
    ctx.restore();
  }

  function burst(x, y, radius, age, colors) {
    if (age < 0 || age >= 1) return;
    const extent = 1 - (1 - age) ** 4;
    const fade = 1 - age * age;
    const count = radius > 32 ? 48 : 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = fade;
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    halo.addColorStop(0, "#ffd057ab");
    halo.addColorStop(.42, "#ff942638");
    halo.addColorStop(1, "#ff4e1d00");
    ctx.fillStyle = halo;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
    glint(0, 0, 13 * fade, "#fff9cc");
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count;
      const speed = radius * (.8 + .15 * Math.sin(7 * i)) * (i % 2 ? 1.16 : .74);
      const vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed;
      const dx = vx * extent, dy = vy * extent + radius * .42 * age ** 2;
      const tail = extent * (1 - age) ** 3;
      const color = colors[i % colors.length];
      ctx.globalAlpha = fade * (.84 + .16 * Math.cos(24 * age + i));
      ctx.lineWidth = i % 2 ? 1.6 : 1.1;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(dx - vx * tail, dy - vy * tail - 4 * age);
      ctx.lineTo(dx, dy);
      ctx.stroke();
      if (i % 5 === 0) glint(dx, dy, 4.5 * fade, color);
    }
    ctx.restore();
  }

  function clear() {
    cancelAnimationFrame(frame);
    clearTimeout(resetTimer);
    archer.classList.remove("is-firing");
    canvas.remove();
  }

  function shoot() {
    if (canvas.isConnected) return;
    header.append(canvas);
    const box = canvas.getBoundingClientRect();
    const heading = document.createRange();
    heading.selectNodeContents(header.querySelector("h1"));
    const titleEdge = heading.getBoundingClientRect().right - box.left;
    // The archer floats by a few pixels. Sample the actual SVG tip at release.
    const head = archer.querySelector(".arrowhead");
    const tip = head.getPointAtLength(0).matrixTransform(head.getScreenCTM());
    const start = { x: tip.x - box.left, y: tip.y - box.top };
    const room = start.x - titleEdge;
    if (room < 20 || !box.height) return clear();
    const radius = Math.min(45, room * .29);
    const end = { x: titleEdge + Math.max(radius + 4, room * .23), y: box.height * .46 };
    const duration = Math.min(720, 320 + room * .62);
    const colors = document.documentElement.dataset.theme === "dark" ? night : gold;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.ceil(box.width * scale);
    canvas.height = Math.ceil(box.height * scale);
    ctx.scale(scale, scale);
    ctx.lineCap = "round";
    if (still.matches) {
      burst(end.x, end.y, radius, .33, colors);
      resetTimer = window.setTimeout(clear, 800);
      return;
    }

    archer.classList.add("is-firing");
    const release = performance.now();
    let landed = false;
    function paint(now) {
      const elapsed = Math.max(0, now - release);
      const age = elapsed - duration;
      if (age > 1500 || still.matches) return clear();
      ctx.clearRect(0, 0, box.width, box.height);
      if (age < 0) {
        flight(start, end, elapsed / duration);
      } else {
        if (!landed) {
          landed = true;
          gallop();
        }
        burst(end.x, end.y, radius, age / 1230, colors);
        if (room > 155) {
          burst(end.x + 1.36 * radius, end.y - 11, radius * .56, (age - 145) / 980, colors);
          burst(end.x + 2.36 * radius, end.y + 5, radius * .4, (age - 310) / 880, colors);
        }
      }
      frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
  }

  archer.disabled = false;
  for (const [button, action] of [[archer, shoot], [runButton, gallop]]) {
    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !still.matches) action();
    });
    button.addEventListener("click", action);
  }
  function reset() {
    clear();
    crossing?.cancel();
    crossing = null;
    sunrise.classList.remove("is-running");
  }
  window.addEventListener("resize", reset);
  window.addEventListener("pagehide", reset);
  still.addEventListener("change", reset);
})();
