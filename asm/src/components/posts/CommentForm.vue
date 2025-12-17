<script setup>
import { ref } from 'vue';

const content = ref('');
const emit = defineEmits(['submit-comment']);

const handleSubmit = () => {
  if (content.value.trim()) {
    emit('submit-comment', content.value);
    content.value = ''; // Reset form
  } else {
    alert("Vui lòng nhập nội dung!");
  }
};
</script>

<template>
  <div class="card mb-4">
    <div class="card-body">
      <h5 class="card-title">Để lại bình luận</h5>
      <form @submit.prevent="handleSubmit">
        <div class="mb-3">
          <textarea 
            v-model="content" 
            class="form-control" 
            rows="3" 
            placeholder="Chia sẻ ý kiến của bạn...">
          </textarea>
        </div>
        <button type="submit" class="btn btn-primary">Gửi bình luận</button>
      </form>
    </div>
  </div>
</template>