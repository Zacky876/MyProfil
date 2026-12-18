const canvas = document.getElementById("sparkCanvas");
const ctx = canvas.getContext("2d");
const burstButton = document.getElementById("burstButton");
const messageButton = document.getElementById("messageButton");
const secretNote = document.getElementById("secretNote");

let width = 0;
let height = 0;
let particles = [];
let pointer = { x: 0, y: 0 };

const palette = ["#b92f55", "#8d1738", "#d8a64b", "#ffe2a3", "#fff8ee"];

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function addParticle(x, y, options = {}) {
  const angle = options.angle ?? Math.random() * Math.PI * 2;
  const speed = options.speed ?? 1.5 + Math.random() * 5;

  particles.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - Math.random() * 1.2,
    life: options.life ?? 70 + Math.random() * 50,
    age: 0,
    size: options.size ?? 2 + Math.random() * 4,
    color: options.color ?? palette[Math.floor(Math.random() * palette.length)],
    gravity: options.gravity ?? 0.045,
    spin: Math.random() * Math.PI
  });
}

function burst(x = width / 2, y = height / 2, count = 90) {
  for (let i = 0; i < count; i += 1) {
    addParticle(x, y, {
      angle: (Math.PI * 2 * i) / count + Math.random() * 0.16,
      speed: 2 + Math.random() * 7,
      size: 2 + Math.random() * 5,
      life: 70 + Math.random() * 55
    });
  }
}

function heartBurst(x = width / 2, y = height / 2) {
  for (let i = 0; i < 130; i += 1) {
    const t = (Math.PI * 2 * i) / 130;
    const hx = 16 * Math.sin(t) ** 3;
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    particles.push({
      x,
      y,
      vx: hx * 0.23 + (Math.random() - 0.5) * 1.4,
      vy: hy * 0.23 + (Math.random() - 0.5) * 1.4,
      life: 100 + Math.random() * 45,
      age: 0,
      size: 2.2 + Math.random() * 3,
      color: palette[Math.floor(Math.random() * palette.length)],
      gravity: 0.018,
      spin: Math.random() * Math.PI
    });
  }
}

function animate() {
  ctx.clearRect(0, 0, width, height);

  particles = particles.filter((particle) => particle.age < particle.life);

  for (const particle of particles) {
    particle.age += 1;
    particle.vy += particle.gravity;
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.spin += 0.12;

    const alpha = Math.max(0, 1 - particle.age / particle.life);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(particle.x, particle.y);
    ctx.rotate(particle.spin);
    ctx.fillStyle = particle.color;
    ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
    ctx.restore();
  }

  requestAnimationFrame(animate);
}

function addAmbientSparkles() {
  if (document.hidden) return;
  for (let i = 0; i < 8; i += 1) {
    addParticle(Math.random() * width, height + 12, {
      angle: -Math.PI / 2 + (Math.random() - 0.5) * 0.8,
      speed: 1.2 + Math.random() * 2,
      size: 1.5 + Math.random() * 3.8,
      life: 90 + Math.random() * 70,
      gravity: -0.002,
      color: palette[Math.floor(Math.random() * palette.length)]
    });
  }
}

function setupReveal() {
  const revealItems = document.querySelectorAll(".timeline-item, .moment-card, .message-shell, .secret-note");
  revealItems.forEach((item) => item.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY };
});

window.addEventListener("click", (event) => {
  if (event.target.closest("a, button")) return;
  burst(event.clientX, event.clientY, 28);
});

burstButton.addEventListener("click", () => {
  burst(pointer.x || width / 2, pointer.y || height * 0.45, 190);
});

messageButton.addEventListener("click", () => {
  secretNote.classList.add("is-open", "is-visible");
  heartBurst(width / 2, height * 0.48);
  secretNote.scrollIntoView({ behavior: "smooth", block: "center" });
});

resizeCanvas();
setupReveal();
animate();
setInterval(addAmbientSparkles, 900);
setTimeout(() => burst(width / 2, height * 0.42, 110), 450);
