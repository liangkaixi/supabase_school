<script setup>
const props = defineProps({
  result: { type: Object, default: null },
});
</script>

<template>
  <div v-if="result" class="card">
    <div class="row">
      <span class="k">姓名</span
      ><span class="v">{{ result.student_name }}</span>
    </div>
    <div class="row">
      <span class="k">班级</span><span class="v">{{ result.class_name }}</span>
    </div>
    <div class="row">
      <span class="k">教室</span
      ><span class="v"
        >{{ result.classroom_building }} {{ result.classroom_room }}
        {{ result.classroom_floor || "" }}</span
      >
    </div>
  </div>
  <div v-else class="empty">暂无数据</div>
</template>

<script>
export default { components: {} };
</script>

<style scoped>
.card {
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 16px;
  background: #fff;
}
.row {
  display: flex;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px dashed #f0f0f0;
}
.row:last-child {
  border-bottom: none;
}
.k {
  width: 64px;
  color: #666;
}
.v {
  flex: 1;
  color: #111;
}
.empty {
  color: #888;
  text-align: center;
  padding: 24px;
}
</style>
