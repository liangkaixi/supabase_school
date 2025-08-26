<script setup>
import { onMounted, ref, watch, nextTick } from "vue";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

const speed = ref(240);
const autoRotate = ref(false);

const CLASSES = {
  b1: {
    name: "1 栋",
    floors: [
      { name: "三楼", items: ["二4班", "二3班", "二2班", "二1班"] },
      { name: "二楼", items: ["二5班", "二6班", "二7班", "二8班"] },
      { name: "一楼", items: ["二12班", "二11班", "二10班", "二9班"] },
    ],
  },
  b2: {
    name: "2 栋",
    floors: [
      { name: "三楼", items: ["一3班", "一4班"] },
      { name: "二楼", items: ["一5班", "一6班"] },
      { name: "一楼", items: ["一7班", "一8班"] },
    ],
  },
  b3: {
    name: "3 栋",
    floors: [
      { name: "三楼", items: ["五4班", "五3班", "五2班", "五1班"] },
      { name: "二楼", items: ["五5班", "五6班", "五7班", "五8班"] },
      { name: "一楼", items: ["一2班", "五11班", "五10班", "五9班"] },
    ],
  },
  b4: {
    name: "4 栋",
    floors: [
      { name: "三楼", items: ["四4班", "四3班", "四2班", "四1班"] },
      { name: "二楼", items: ["四5班", "四6班", "四7班", "四8班"] },
      { name: "一楼", items: ["一1班", "四11班", "四10班", "四9班"] },
    ],
  },
  b5: {
    name: "5 栋",
    floors: [
      { name: "四楼", items: ["三1班", "三2班", "三3班", "三4班"] },
      { name: "三楼", items: ["三5班", "三6班", "三7班", "三8班"] },
      { name: "二楼", items: ["三9班", "三10班", "三11班", "三12班"] },
      { name: "一楼", items: ["一11班", "一12班", "一13班", "三13班"] },
    ],
  },
  lab: {
    name: "综合教学楼",
    floors: [
      { name: "四楼", items: ["六4班", "六3班", "六2班", "六1班"] },
      { name: "三楼", items: ["六7班", "六6班", "六5班"] },
      { name: "二楼", items: ["六10班", "六9班", "六8班"] },
      { name: "一楼", items: ["一9班", "一10班"] },
    ],
  },
};

const routes = {
  b1: "#path-b1",
  b2: "#path-b2",
  b3: "#path-b3",
  b4: "#path-b4",
  b5: "#path-b5",
  lab: "#path-lab",
};

const panelTitle = ref("请选择楼栋");
const panelBody = ref("");
const filterText = ref("");

// 从父组件接收目标班级（如 “三年级11班”），用于自动定位
const props = defineProps({
  targetClassName: { type: String, default: "" },
});

// 规范化：三年级11班 / 三 11 班 -> 三11班
function normalizeClassName(raw) {
  const s = (raw || '').trim();
  if (!s) return '';
  let m = s.match(/(一|二|三|四|五|六)年级\s*(\d{1,2})\s*班/);
  if (m) return `${m[1]}${m[2]}班`;
  m = s.match(/(一|二|三|四|五|六)\s*(\d{1,2})\s*班/);
  if (m) return `${m[1]}${m[2]}班`;
  return s;
}

function classToBuilding(kw) {
  kw = (kw || "").trim();
  for (const [bid, data] of Object.entries(CLASSES)) {
    for (const f of data.floors) {
      for (const name of f.items) {
        if (name.includes(kw)) return { bid, name };
      }
    }
  }
  return null;
}

function selectBuilding(bid) {
  document
    .querySelectorAll(".building")
    .forEach((b) => b.classList.remove("active"));
  const rect = document.getElementById(bid);
  if (rect) rect.classList.add("active");
}

// 清除现有路线与动画，避免多条路线叠加
function clearRoutes() {
  const hero = document.querySelector("#hero");
  if (hero) gsap.killTweensOf(hero);
  document.querySelectorAll(".route").forEach((p) => {
    gsap.killTweensOf(p);
    p.classList.add("hidden");
    p.removeAttribute("style");
    p.style.opacity = 1;
  });
}

function renderClasses(bid, highlightName = "") {
  const data = CLASSES[bid];
  if (!data) {
    panelTitle.value = "未配置的楼栋";
    panelBody.value = '<p class="empty">没有数据</p>';
    return;
  }
  panelTitle.value = data.name;
  const html = data.floors
    .map((f) => {
      const hasHit = highlightName && f.items.includes(highlightName);
      const items = f.items
        .map(
          (x) =>
            `<span class="tag ${x === highlightName ? "hit" : ""}">${x}</span>`
        )
        .join("");
      return `<div class="floor${hasHit ? ' floor-hit' : ''}"><h3>${f.name}</h3><div class="tags">${items}</div></div>`;
    })
    .join("");
  panelBody.value = html;
}

function moveAlong(pathSel) {
  // 先清理所有路线
  clearRoutes();
  const hero = document.querySelector("#hero");
  const path = document.querySelector(pathSel);
  if (!path) { return; }
  gsap.killTweensOf(hero);
  gsap.killTweensOf(path);
  path.classList.remove("hidden");
  const total = path.getTotalLength();
  path.style.strokeDasharray = total;
  path.style.strokeDashoffset = total;
  const pxPerSec = Number(speed.value || 240);
  const duration = Math.max(0.6, total / pxPerSec);
  gsap.to(path, {
    strokeDashoffset: 0,
    duration: duration * 0.98,
    ease: "power1.inOut",
  });
  gsap.to(hero, {
    duration,
    ease: "power1.inOut",
    motionPath: {
      path,
      align: path,
      alignOrigin: [0.5, 0.5],
      autoRotate: autoRotate.value,
    },
    // 不自动隐藏路线，保持可见，直到选择新的楼栋或重置
  });
}

// 根据父组件传入的班级名自动定位
watch(
  () => props.targetClassName,
  async (val) => {
    const kw = normalizeClassName(val);
    if (!kw) return;
    await nextTick();
    const hit = classToBuilding(kw);
    if (!hit) return;
    selectBuilding(hit.bid);
    moveAlong(routes[hit.bid]);
    renderClasses(hit.bid, hit.name);
  },
  { immediate: true, flush: 'post' }
);

function locate() {
  const hit = classToBuilding(filterText.value);
  if (!hit) {
    panelTitle.value = "未找到";
    panelBody.value = `<p class="empty">没有匹配“${filterText.value}”的班级。</p>`;
    return;
  }
  selectBuilding(hit.bid);
  moveAlong(routes[hit.bid]);
  renderClasses(hit.bid, hit.name);
}

function reset() {
  const hero = document.querySelector("#hero");
  gsap.killTweensOf(hero);
  document.querySelectorAll(".route").forEach((p) => {
    p.classList.add("hidden");
    p.removeAttribute("style");
    p.style.opacity = 1;
  });
  document
    .querySelectorAll(".building")
    .forEach((b) => b.classList.remove("active"));
  hero.setAttribute("transform", "translate(160,100) scale(0.06)");
  panelTitle.value = "请选择楼栋";
  panelBody.value =
    '<p class="empty">点击 1~5 栋或综合楼，或在上方输入班级并“定位”。</p>';
}

onMounted(() => {
  reset();
  if (props.targetClassName) {
    nextTick(() => {
      const kw = normalizeClassName(props.targetClassName);
      const hit = classToBuilding(kw);
      if (hit) {
        selectBuilding(hit.bid);
        moveAlong(routes[hit.bid]);
        renderClasses(hit.bid, hit.name);
      }
    });
  }
});
</script>

<template>
  <div class="shell">
    <div class="header">
      <h1 class="title-center">校园平面图</h1>
      <div class="tools"></div>
    </div>

    <div class="layout">
      <div class="card">
        <!-- SVG 同原始代码，略作改写使用 Vue 模板 -->
        <svg id="map" viewBox="0 0 900 620" aria-label="校园平面图">
          <defs>
            <symbol id="avatar" viewBox="0 0 1024 1024">
              <path
                d="M629.3 906.1H394.7l-77.9-74c23.4-89.3 83.4-130.1 83.4-130.1h223.7s59.9 40.8 83.4 130.1l-78 74z"
                fill="#99D37A"
              />
              <path
                d="M549.3 735.6L538.5 764l-1.8 4.6-7.4 19.5h-37.6l-20-52.5z"
                fill="#F5C73E"
              />
              <path d="M529.3 788.1h-37.6l-20 118h77.6z" fill="#FCE170" />
              <path
                d="M394.7 827.1v79h-87.2c0-27.6 3.5-57.2 9.3-79h77.9zM716.5 906.1h-87.2v-79h77.9c5.7 21.8 9.3 51.4 9.3 79z"
                fill="#FFECE3"
              />
              <path
                d="M517.3 720.1l-26.8 38.6c-9.6 13.9-30 14.4-40.3 1l-46.4-60.4 113.5 20.8z"
                fill="#FFFFFF"
              />
              <path
                d="M506.7 720.1l26.8 38.6c9.6 13.9 30 14.4 40.3 1l46.4-60.4-113.5 20.8z"
                fill="#FFFFFF"
              />
              <path
                d="M249.7 470.5a76.8 76.8 0 1 0 153.6 0 76.8 76.8 0 1 0-153.6 0Z"
                fill="#F7DBD0"
              />
              <path
                d="M774.3 470.5a76.8 76.8 0 1 0 153.6 0 76.8 76.8 0 1 0-153.6 0Z"
                fill="#F7DBD0"
              />
              <path
                d="M512 459.5a269.3 269.3 0 1 0 538.6 0 269.3 269.3 0 1 0-538.6 0Z"
                fill="#FFECE3"
              />
              <path
                d="M812.6 394c-4.1.1-8.3.2-12.4.2-83.8 0-162.2-23.1-229.1-63.4-69.3 44.5-151.8 70.4-240.4 70.4-40.9 0-80.6-5.5-118.3-15.9 11-87.8 60.1-164.1 130.1-211.9C390.9 140.3 449.3 121 512 121s121 19.4 169.4 52.4c15.7 10.7 30.4 22.9 43.8 36.3 48.4 48.3 80.5 112.7 87.4 184.3z"
                fill="#AD6D5A"
              />
              <path
                d="M436.3 526.3c-7 0-12.7-5.7-12.7-12.7v-10.2c0-7 5.7-12.7 12.7-12.7s12.7 5.7 12.7 12.7v10.2c0 7.1-5.7 12.7-12.7 12.7zM587.7 526.3c-7 0-12.7-5.7-12.7-12.7v-10.2c0-7 5.7-12.7 12.7-12.7s12.7 5.7 12.7 12.7v10.2c0 7.1-5.7 12.7-12.7 12.7zM512 597.7c-16.4 0-31.9-7.1-42.7-19.4-4.6-5.3-4-13.3 1.2-17.9 5.3-4.6 13.3-4 17.9 1.2 6 6.8 14.6 10.8 23.6 10.8s17.6-3.9 23.6-10.7c4.6-5.3 12.6-5.8 17.9-1.2 5.3 4.6 5.8 12.6 1.2 17.9-10.8 12.2-26.3 19.3-42.7 19.3z"
                fill="#450064"
              />
              <path
                d="M823.1 398.8l-.6-5.7c-6.9-71.6-39-139.2-90.3-190.4-13.9-13.9-29.1-26.5-45.2-37.5-51.9-35.5-112.4-54.2-175-54.2-62.8 0-123.3 18.7-175.1 54.1-74.3 50.8-123.3 130.5-134.4 218.9l-1.1 8.6 6.5 1.8c-7.2 4-13.9 9-19.8 15-16.2 16.4-25.1 38.1-25.1 61.1 0 47.9 38.9 86.8 86.8 86.8h.6C274 620.5 320.5 673.7 380 705.7c-19.3 17.6-51.3 53.7-69.3 111.4h-1.6l-2 7.4c-6 22.7-9.6 53.2-9.6 81.6v10H726.6v-10c0-28-3.6-58.5-9.6-81.5l-2-7.5h-1.6c-18.1-57.7-50.9-94.3-69.4-111.4 59.5-32 106-85.1 129.7-148.4h.6c47.9 0 86.8-38.9 86.8-86.8 0-29.8-15.1-56.1-38-71.7z"
                fill="#450064"
              />
            </symbol>
          </defs>

          <!-- 道路与楼栋，按原始 SVG -->
          <rect class="road" x="120" y="80" width="80" height="440" rx="12" />
          <rect class="road" x="120" y="520" width="260" height="80" rx="12" />
          <rect class="road" x="380" y="140" width="80" height="460" rx="12" />
          <line class="roadCenter" x1="160" y1="100" x2="160" y2="540" />
          <line class="roadCenter" x1="160" y1="560" x2="420" y2="560" />
          <line class="roadCenter" x1="420" y1="160" x2="420" y2="540" />
          <rect
            id="gate"
            class="gate"
            x="112"
            y="50"
            width="96"
            height="36"
            rx="8"
          />
          <text x="160" y="74" text-anchor="middle" fill="#fff">校门</text>

          <rect
            id="b2"
            class="building"
            x="230"
            y="220"
            width="140"
            height="60"
            @click="
              selectBuilding('b2');
              moveAlong('#path-b2');
              renderClasses('b2');
            "
          />
          <text x="300" y="255" text-anchor="middle">2 栋</text>
          <rect
            id="b1"
            class="building"
            x="230"
            y="320"
            width="140"
            height="60"
            @click="
              selectBuilding('b1');
              moveAlong('#path-b1');
              renderClasses('b1');
            "
          />
          <text x="300" y="355" text-anchor="middle">1 栋</text>
          <rect
            id="b3"
            class="building"
            x="470"
            y="220"
            width="140"
            height="60"
            @click="
              selectBuilding('b3');
              moveAlong('#path-b3');
              renderClasses('b3');
            "
          />
          <text x="540" y="255" text-anchor="middle">3 栋</text>
          <rect
            id="b4"
            class="building"
            x="470"
            y="320"
            width="140"
            height="60"
            @click="
              selectBuilding('b4');
              moveAlong('#path-b4');
              renderClasses('b4');
            "
          />
          <text x="540" y="355" text-anchor="middle">4 栋</text>
          <rect
            id="b5"
            class="building"
            x="710"
            y="220"
            width="140"
            height="60"
            @click="
              selectBuilding('b5');
              moveAlong('#path-b5');
              renderClasses('b5');
            "
          />
          <text x="780" y="255" text-anchor="middle">5 栋</text>
          <rect
            id="lab"
            class="building"
            x="320"
            y="120"
            width="160"
            height="60"
            @click="
              selectBuilding('lab');
              moveAlong('#path-lab');
              renderClasses('lab');
            "
          />
          <text x="400" y="155" text-anchor="middle">综合教学楼</text>

          <path
            id="path-b1"
            class="route hidden"
            d="M160,100 L160,560 L420,560 L420,350 L300,350"
          />
          <path
            id="path-b2"
            class="route hidden"
            d="M160,100 L160,560 L420,560 L420,250 L300,250"
          />
          <path
            id="path-b3"
            class="route hidden"
            d="M160,100 L160,560 L420,560 L420,250 L540,250"
          />
          <path
            id="path-b4"
            class="route hidden"
            d="M160,100 L160,560 L420,560 L420,350 L540,350"
          />
          <path
            id="path-b5"
            class="route hidden"
            d="M160,100 L160,560 L420,560 L420,250 L780,250"
          />
          <path
            id="path-lab"
            class="route hidden"
            d="M160,100 L160,560 L420,560 L420,150"
          />

          <g
            id="hero"
            transform="translate(160,100) scale(0.06)"
            style="pointer-events: none"
          >
            <use href="#avatar"></use>
          </g>
        </svg>
        <p class="hint hint-center">白沙小学班级查询系统</p>
      </div>

      <div class="card">
        <div class="b-head">
          <div class="b-title b-title-center">{{ panelTitle }}</div>
        </div>
        <div class="search">
          <input
            v-model="filterText"
            @keydown.enter="locate"
            placeholder="输入班级检索并导航（如三3班/六4班"
          />
          <button class="btn" @click="locate">定位</button>
        </div>
        <div v-html="panelBody"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  max-width: 1180px;
  margin: auto;
  padding: 16px;
}
.header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
}
.title-center { text-align: center; width: 100%; }
.tools {
  display: flex;
  gap: 10px;
  align-items: center;
}
.btn,
.field {
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 10px;
  padding: 8px 12px;
  font-weight: 600;
  cursor: pointer;
}
.layout {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 14px;
}
.tools label {
  user-select: none;
}
.card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 10px 32px rgba(16, 24, 40, 0.08);
  padding: 12px;
}
.hint {
  color: #6b7280;
  font-size: 13px;
  margin-top: 8px;
}
.hint-center { text-align:center; }
svg {
  width: 100%;
  height: auto;
  border-radius: 12px;
  background: #fff;
}
text {
  font-weight: 700;
  fill: #374151;
  pointer-events: none;
  font-size: 18px; /* 放大平面图标签字号 */
}
.road {
  fill: #d9dee6;
}
.roadCenter {
  stroke: #9aa3af;
  stroke-width: 2;
  fill: none;
  stroke-dasharray: 6 6;
}
.building {
  fill: #eef1f6;
  stroke: #3b3f46;
  stroke-width: 2;
  rx: 8;
  ry: 8;
  cursor: pointer;
  transition: fill 0.2s, transform 0.2s;
}
.building:hover {
  fill: #ffe08a;
  transform: translateY(-1px);
}
.building.active {
  stroke: #2563eb;
  stroke-width: 3;
}
.gate {
  fill: #94a3b8;
  stroke: #334155;
  stroke-width: 2;
  rx: 8;
  ry: 8;
}
.route {
  fill: none;
  stroke: #0ea5e9;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 6;
  opacity: 0.96;
  filter: drop-shadow(0 0 4px rgba(14, 165, 233, 0.45));
}
.route.hidden {
  opacity: 0;
  display: none;
}
.b-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.b-title {
  font-size: 16px;
  font-weight: 800;
}
.b-title-center { text-align:center; width:100%; }
.floor {
  margin-bottom: 10px;
}
.floor-hit {
  background: #fff7ed; /* 温暖高亮背景 */
  border: 1px solid #fdba74;
  border-radius: 8px;
  padding: 6px;
}
.floor-hit h3 { color: #b45309; font-weight: 900; }
.floor h3 {
  margin: 0 0 6px 0;
  font-size: 14px;
  color: #111827;
}
:deep(.tags) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
:deep(.tag) {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 999px;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  font-weight: 600;
}
:deep(.tag.hit) {
  background: #fde68a; /* 班级高亮颜色 */
  border-color: #f59e0b;
  color: #7c2d12;
  font-weight: 800;
}
:deep(.floor-hit) {
  background: #fff7ed; /* 温暖高亮背景 */
  border: 1px solid #fdba74;
  border-radius: 8px;
  padding: 6px;
}
:deep(.floor-hit) h3 { color: #b45309; font-weight: 900; }
.empty {
  color: #6b7280;
  font-size: 14px;
}
.search {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  margin-bottom: 10px;
}
.search input {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}
@media (max-width: 980px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
