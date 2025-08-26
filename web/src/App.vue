<script setup>
import { ref } from "vue";
import IdInput from "./components/IdInput.vue";
import ResultCard from "./components/ResultCard.vue";
import CampusNavigator from "./components/CampusNavigator.vue";
import { supabase } from "@/lib/supabase";
import { sha256Hex, validateChineseIdNumber } from "@/utils/id";
import { logger } from "@/lib/logger";

const loading = ref(false);
const result = ref(null);
const error = ref("");

async function handleSearch(idRaw) {
  if (!supabase) {
    error.value =
      "后端未配置：请在 web/.env 设置 VITE_SUPABASE_URL 与 VITE_SUPABASE_ANON_KEY 后重启";
    return;
  }
  loading.value = true;
  error.value = "";
  result.value = null;
  try {
    let idHash = ''
    let last6 = ''
    const raw = idRaw.trim().toUpperCase()
    if (validateChineseIdNumber(raw)) {
      idHash = await sha256Hex(raw)
    } else if (/^\d{6}$/.test(raw)) {
      last6 = raw
    } else {
      throw new Error('请输入18位身份证或后6位')
    }
    logger.info("lookup start", { mode: idHash ? 'full' : 'last6' });
    let row = null
    if (idHash) {
      const { data, error: err } = await supabase.rpc("bsxx_lookup_student", { id_hash: idHash });
      if (err) throw err;
      row = Array.isArray(data) ? data[0] : data
    } else {
      const { data, error: err } = await supabase.rpc('bsxx_lookup_student_by_last6', { last6 });
      if (err) throw err;
      row = Array.isArray(data) ? data[0] : data
    }
    result.value = row || null;
    if (!result.value) error.value = "未找到匹配的信息";
    logger.info("lookup done");
  } catch (e) {
    error.value = e?.message || "查询失败";
    logger.error("lookup error", { error: e?.message });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <main class="wrap">
    <h1>教室查询</h1>
    <p class="sub">输入身份证号查询所属班级与教室位置</p>
    <IdInput @search="handleSearch" />

    <div v-if="loading" class="loading">查询中...</div>
    <div v-else>
      <ResultCard :result="result" />
      <CampusNavigator :targetClassName="result?.class_name || ''" />
      <p v-if="error" class="err">{{ error }}</p>
    </div>
  </main>
</template>

<style scoped>
.wrap {
  max-width: 720px;
  margin: 40px auto;
  padding: 0 16px;
}
h1 {
  margin: 0 0 8px;
}
.sub {
  color: #666;
  margin: 0 0 16px;
}
.loading {
  padding: 16px;
  color: #555;
}
.err {
  color: #e11;
  margin-top: 12px;
}
</style>
