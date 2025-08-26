<script setup>
import { ref } from 'vue'
import { validateChineseIdNumber } from '@/utils/id'

const emit = defineEmits(['search'])
const idInput = ref('')
const error = ref('')
const loading = ref(false)

function isLast6(val) {
  return /^\d{6}$/.test(val)
}

async function onSubmit() {
  error.value = ''
  const raw = idInput.value.trim().toUpperCase()
  const ok = validateChineseIdNumber(raw) || isLast6(raw)
  if (!ok) {
    error.value = '请输入18位身份证或后6位数字'
    return
  }
  loading.value = true
  try {
    await emit('search', raw)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="id-input">
    <input
      v-model="idInput"
      placeholder="请输入18位身份证或后6位"
      class="input"
      @keyup.enter="onSubmit"
    />
    <button class="btn" :disabled="loading" @click="onSubmit">
      {{ loading ? '查询中...' : '查询' }}
    </button>
    <p v-if="error" class="err">{{ error }}</p>
  </div>
</template>

<style scoped>
.id-input { display: flex; gap: 8px; align-items: center; }
.input { flex: 1; padding: 10px 12px; border: 1px solid #ddd; border-radius: 6px; }
.btn { padding: 10px 16px; border: none; border-radius: 6px; background: #42b883; color: #fff; cursor: pointer; }
.btn:disabled { opacity: .6; cursor: not-allowed; }
.err { color: #e11; margin: 4px 0 0; }
</style>
