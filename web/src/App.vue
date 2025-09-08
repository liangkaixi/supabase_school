<script setup>
import { ref } from "vue";
import IdInput from "./components/IdInput.vue";
import ResultCard from "./components/ResultCard.vue";
import CampusNavigator from "./components/CampusNavigator.vue";
import { supabase } from "@/lib/supabase";
import { logger } from "@/lib/logger";

const loading = ref(false);
const result = ref(null);
const error = ref("");
const targetClass = ref("");

// 支持：按年级 +（姓名 或 身份证后6位）查询 bsxx_students_plain
async function handleSearch(payload) {
  if (!supabase) {
    error.value =
      "后端未配置：请在 web/.env 设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 后重启";
    return;
  }
  loading.value = true;
  error.value = "";
  result.value = null;
  try {
    const { keyword, grade } = payload || {};
    if (!keyword || !grade) throw new Error("请输入姓名/后6位并选择年级");

    let query = supabase
      .from("bsxx_students_plain")
      .select("name,id_card,class_name")
      .limit(1);
    // 年级过滤（class_name 形如 “四年级1班”）
    query = query.ilike("class_name", `${grade}%`);

    if (/^[0-9Xx]{6}$/.test(keyword)) {
      // 身份证后6位
      query = query.ilike("id_card", `%${keyword}`);
    } else {
      // 姓名（模糊）
      query = query.ilike("name", `%${keyword}%`);
    }

    const { data, error: err } = await query;
    if (err) throw err;
    const row = Array.isArray(data) ? data[0] : data;
    result.value = row
      ? { student_name: row.name, class_name: row.class_name }
      : null;
    if (!result.value) error.value = "未找到匹配的信息";
    logger.info("lookup done");
  } catch (e) {
    error.value = e?.message || "查询失败";
    logger.error("lookup error", { error: e?.message });
  } finally {
    loading.value = false;
  }
}

// 处理班级导航：直接把班级名传给地图组件
function handleNavigate(classInput) {
  targetClass.value = classInput;
  // 同时清空查询结果提示
  result.value = null;
  error.value = "";
}
</script>

<template>
  <main class="wrap container">
    <h1>白沙小学班级查询与导航</h1>
    <p class="sub">一四年级学生查询 / 直接输入班级导航</p>
    <IdInput @search="handleSearch" @navigate="handleNavigate" />

    <div v-if="loading" class="loading">查询中...</div>
    <div v-else>
      <ResultCard :result="result" />
      <CampusNavigator
        :targetClassName="result?.class_name || targetClass || ''"
      />
      <p v-if="error" class="err">{{ error }}</p>
    </div>
  </main>
</template>

<style scoped>
.wrap {
  max-width: 760px;
  margin: 20px auto 40px;
  padding: 0 12px;
}
h1 {
  margin: 0 0 8px;
  text-align: center;
}
.sub {
  color: #666;
  margin: 0 0 16px;
  text-align: center;
}
.loading {
  padding: 12px;
  color: #555;
}
.err {
  color: #e11;
  margin-top: 12px;
}
</style>
