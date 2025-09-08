<script setup>
import { ref } from "vue";

const emit = defineEmits(["search", "navigate"]);
const keyword = ref("");
const grade = ref("一年级");
const mode = ref("student");
const error = ref("");
const loading = ref(false);

function isLast6(val) {
  return /^[0-9Xx]{6}$/.test(val);
}

function isName(val) {
  return /[\u4e00-\u9fa5]/.test(val) && val.trim().length >= 2;
}

async function onSubmit() {
  error.value = "";
  const raw = (keyword.value || "").trim();
  if (mode.value === "class") {
    if (!raw) {
      error.value = "请输入班级，如 四年级1班";
      return;
    }
    await emit("navigate", raw);
    return;
  }
  const valid = isLast6(raw) || isName(raw);
  if (!valid) {
    error.value = "请输入姓名或身份证后6位";
    return;
  }
  loading.value = true;
  try {
    await emit("search", { keyword: raw, grade: grade.value });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="id-input">
    <div class="toggle">
      <button
        class="pill"
        :class="{ active: mode === 'student' }"
        @click="mode = 'student'"
      >
        一四年级学生查询
      </button>
      <button
        class="pill"
        :class="{ active: mode === 'class' }"
        @click="mode = 'class'"
      >
        班级导航
      </button>
    </div>
    <div v-if="mode === 'student'" class="grades">
      <button
        class="pill"
        :class="{ active: grade === '一年级' }"
        @click="grade = '一年级'"
      >
        一年级
      </button>
      <button
        class="pill"
        :class="{ active: grade === '四年级' }"
        @click="grade = '四年级'"
      >
        四年级
      </button>
    </div>
    <input
      v-model="keyword"
      :placeholder="
        mode === 'student' ? '输入姓名或身份证后6位' : '输入班级，如 四年级1班'
      "
      class="input"
      @keyup.enter="onSubmit"
    />
    <button class="btn" :disabled="loading" @click="onSubmit">
      {{ loading ? "查询中..." : "查询" }}
    </button>
    <p v-if="error" class="err">{{ error }}</p>
  </div>
</template>

<style scoped>
.id-input {
  display: grid;
  gap: 12px;
  align-items: center;
  justify-items: center;
}
.toggle,
.grades {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}
.pill {
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 600;
}
.pill.active {
  background: #42b883;
  color: #fff;
  border-color: #42b883;
}
.input {
  width: 100%;
  max-width: 320px;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
}
@media (min-width: 480px) {
  .input {
    max-width: 360px;
  }
}
@media (min-width: 768px) {
  .input {
    max-width: 420px;
  }
}
.btn {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  background: #42b883;
  color: #fff;
  cursor: pointer;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.err {
  color: #e11;
  margin: 4px 0 0;
}
</style>
