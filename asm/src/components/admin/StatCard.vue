<script setup>
defineProps({
  title: String,
  value: [Number, String],
  color: {
    type: String,
    default: 'primary' // primary, success, warning, danger
  },
  icon: String // Class icon nếu dùng FontAwesome (tuỳ chọn)
});
</script>

<template>
  <div :class="`card text-white bg-${color} mb-3 h-100`">
    <div class="card-body">
      <h5 class="card-title">{{ title }}</h5>
      <p class="card-text display-6 fw-bold">{{ value }}</p>
    </div>
  </div>
</template>