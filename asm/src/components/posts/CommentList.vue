<script setup>
defineProps({
  comments: {
    type: Array,
    default: () => []
  }
});
</script>

<template>
  <div class="comments-section">
    <h5 class="mb-3">Bình luận ({{ comments.length }})</h5>
    <div v-if="comments.length === 0" class="text-muted">
      Chưa có bình luận nào. Hãy là người đầu tiên!
    </div>
    
    <div v-else class="list-group">
      <div v-for="(comment, index) in comments" :key="index" class="list-group-item">
        <div class="d-flex justify-content-between">
          <h6 class="mb-1 fw-bold">{{ comment.user }}</h6>
          <small class="text-muted">{{ comment.date }}</small>
        </div>
        <p class="mb-1">{{ comment.content }}</p>
      </div>
    </div>
  </div>
</template>