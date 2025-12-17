<script setup>
defineProps({
  currentPage: { type: Number, default: 1 },
  totalPages: { type: Number, default: 1 }
});
defineEmits(['change-page']);
</script>

<template>
  <nav aria-label="Page navigation" v-if="totalPages > 1">
    <ul class="pagination justify-content-center">
      <li class="page-item" :class="{ disabled: currentPage === 1 }">
        <a class="page-link" href="#" @click.prevent="$emit('change-page', currentPage - 1)">Trước</a>
      </li>
      
      <li 
        v-for="page in totalPages" 
        :key="page" 
        class="page-item" 
        :class="{ active: currentPage === page }">
        <a class="page-link" href="#" @click.prevent="$emit('change-page', page)">{{ page }}</a>
      </li>
      
      <li class="page-item" :class="{ disabled: currentPage === totalPages }">
        <a class="page-link" href="#" @click.prevent="$emit('change-page', currentPage + 1)">Sau</a>
      </li>
    </ul>
  </nav>
</template>