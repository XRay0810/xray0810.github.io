const messages = [
  "你好，我是徐子锐，来自安徽宣城。",
  "我正在学测绘，也在研究 AI 工具和 Agent。",
  "这个网站是我自己一行行写出来的。",
  "做事稳，善于不断接触新事物——这就是我。"
];

let index = 0;

document.getElementById("helloBtn").addEventListener("click", function () {
  document.getElementById("helloText").textContent = messages[index];
  index = (index + 1) % messages.length;
});
// ===== 3D 数字地形（双轴旋转）=====
const canvas = document.getElementById("terrain");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const cols = 30, rows = 20, spacing = 24;
  let t = 0;
  let yaw = 0, pitch = 0.35;            // 当前水平角 / 竖直角
  let targetYaw = 0, targetPitch = 0.35; // 鼠标想要的角度

  canvas.addEventListener("mousemove", function (e) {
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;   // 0~1
    const relY = (e.clientY - rect.top) / rect.height;   // 0~1
    targetYaw = (relX - 0.5) * 1.6;          // 左右：-0.8 ~ 0.8
    targetPitch = 0.35 + (relY - 0.5) * 1.4; // 上下：-0.35 ~ 1.05
  });
  canvas.addEventListener("mouseleave", function () {
    targetYaw = 0;
    targetPitch = 0.35;  // 鼠标离开，视角慢慢回到默认
  });

  // 三维点 -> 二维屏幕：先绕竖轴转 yaw，再绕横轴转 pitch，最后透视投影
  function project(i, j) {
    const x0 = (i - (cols - 1) / 2) * spacing;
    const z0 = (j - (rows - 1) / 2) * spacing;
    const h = 30 * Math.sin(x0 * 0.02 + t) * Math.cos(z0 * 0.022 - t * 0.7)
            + 14 * Math.sin((x0 + z0) * 0.014 + t * 0.5);
    // 绕竖轴旋转（水平角）
    const x1 = x0 * Math.cos(yaw) - z0 * Math.sin(yaw);
    const z1 = x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
    // 绕横轴旋转（竖直角）
    const y2 = h * Math.cos(pitch) - z1 * Math.sin(pitch);
    const z2 = h * Math.sin(pitch) + z1 * Math.cos(pitch);
    // 透视投影：离相机越远，缩放越小；俯仰越大自动拉远一点防出界
    const fit = 0.88 - 0.42 * Math.abs(Math.sin(pitch));
    const s = 900 / (900 + z2) * fit;
    return [450 + x1 * s, 190 - y2 * s];
  }

  function draw() {
    t += 0.016;
    // 角度平滑跟随鼠标，不生硬跳变；再叠加一点自动摇摆
    yaw += (targetYaw + Math.sin(t * 0.35) * 0.12 - yaw) * 0.05;
    pitch += (targetPitch - pitch) * 0.05;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let j = 0; j < rows; j++) {
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const [x, y] = project(i, j);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(88,166,255," + (0.18 + 0.5 * j / (rows - 1)) + ")";
      ctx.stroke();
    }
    for (let i = 0; i < cols; i++) {
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        const [x, y] = project(i, j);
        j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(88,166,255,0.16)";
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(121,184,255,0.8)";
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const [x, y] = project(i, j);
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}
// ===== 粒子背景 =====
const pc = document.getElementById('particles');
const pctx = pc.getContext('2d');
let dots = [];
function resizeParticles() {
  pc.width = innerWidth;
  pc.height = innerHeight;
  dots = Array.from({ length: 70 }, () => ({
    x: Math.random() * pc.width,
    y: Math.random() * pc.height,
    vx: (Math.random() - .5) * .4,
    vy: (Math.random() - .5) * .4,
    r: Math.random() * 1.8 + .6
  }));
}
resizeParticles();
addEventListener('resize', resizeParticles);
(function drawParticles() {
  pctx.clearRect(0, 0, pc.width, pc.height);
  pctx.fillStyle = 'rgba(88,166,255,.55)';
  for (const d of dots) {
    d.x += d.vx; d.y += d.vy;
    if (d.x < 0 || d.x > pc.width) d.vx *= -1;
    if (d.y < 0 || d.y > pc.height) d.vy *= -1;
    pctx.beginPath();
    pctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    pctx.fill();
  }
  requestAnimationFrame(drawParticles);
})();

// ===== 滚动淡入 =====
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('show');
  });
}, { threshold: .15 });
document.querySelectorAll('h2, p, li').forEach(el => {
  el.classList.add('reveal');
  io.observe(el);
});