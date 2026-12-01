// Синяя скульптура на первом экране состоит из замкнутых линий.
// Все тексты, ссылки и разделы доступны независимо от рисунка.
const canvas = document.querySelector("#sculpture");
const context = canvas.getContext("2d");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

function drawSculpture(turn) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const pixels = Math.round(width * density);
  if (canvas.width !== pixels || canvas.height !== Math.round(height * density)) {
    canvas.width = pixels;
    canvas.height = Math.round(height * density);
  }
  context.setTransform(density, 0, 0, density, 0, 0);
  context.clearRect(0, 0, width, height);
  context.translate(width / 2, height / 2);
  const scale = width / 4.65;

  // Каждый срез — эллипс. Его поворот и толщина меняются вдоль кольца.
  for (let ring = 0; ring < 100; ring++) {
    const angle = ring * Math.PI * 2 / 100;
    const twist = angle * 1.5 + turn;
    context.beginPath();
    for (let step = 0; step <= 60; step++) {
      const arc = step * Math.PI * 2 / 60;
      const major = 0.76 * Math.cos(arc);
      const minor = 0.33 * Math.sin(arc);
      const radius = 1.21 + major * Math.cos(twist) - minor * Math.sin(twist);
      const depth = major * Math.sin(twist) + minor * Math.cos(twist);
      const x = radius * Math.cos(angle);
      const y = radius * Math.sin(angle) * 0.68 + depth * 0.74;
      const screenX = (x * 0.89 + y * 0.45) * scale;
      const screenY = (y * 0.89 - x * 0.45) * scale;
      if (step === 0) context.moveTo(screenX, screenY);
      else context.lineTo(screenX, screenY);
    }
    const light = 52 + 20 * Math.cos(angle + 1);
    context.strokeStyle = `hsl(224, 100%, ${light}%)`;
    context.lineWidth = Math.max(0.9, width / 365);
    context.stroke();
  }
}

// Короткий плавный поворот при открытии страницы.
if (context) {
  let turn = 0;
  const start = performance.now();
  function animate(now) {
    const progress = motion.matches ? 1 : Math.min((now - start) / 2400, 1);
    turn = 0.8 * (1 - (1 - progress) ** 3);
    drawSculpture(turn);
    if (progress < 1) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  window.addEventListener("resize", () => drawSculpture(turn));
}

// Меню занимает две строки на телефоне. Оставляем под ним место для якорей.
const header = document.querySelector("header");
if ("ResizeObserver" in window) {
  const headerObserver = new ResizeObserver(() => {
    document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
  });
  headerObserver.observe(header);
}

// Элементы всегда доступны. Анимация добавляется один раз при входе в экран.
if ("IntersectionObserver" in window && !motion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("appearing");
        reveal.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll(".section h2, #about .statement, article, .socials a")
    .forEach(element => reveal.observe(element));
}
