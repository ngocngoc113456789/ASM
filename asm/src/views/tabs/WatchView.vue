<script setup>
import { computed } from 'vue';
import { usePostStore } from '../../stores/posts'; // Gọi Store bài viết
import PostCard from '../../components/posts/PostCard.vue'; // Tái sử dụng thẻ PostCard

const store = usePostStore();

// Lọc danh sách: Chỉ lấy những bài viết có chứa Video
const videoPosts = computed(() => {
    return store.posts.filter(post => post.video && post.video.trim() !== '');
});
</script>

<template>
    <div class="container-fluid py-3">
        <div class="row justify-content-center">
            <div class="col-12 col-md-10 col-lg-8 col-xl-7">
                
                <div class="d-flex justify-content-between align-items-center mb-4 px-2">
                    <h3 class="fw-bold text-white mb-0">Video</h3>
                    <div class="bg-secondary bg-opacity-25 p-2 rounded-circle cursor-pointer">
                        <i class="bi bi-search text-white"></i>
                    </div>
                </div>

                <div v-if="videoPosts.length > 0">
                    <PostCard v-for="post in videoPosts" :key="post.id" :post="post" class="mb-4" />
                </div>

                <div v-else class="text-center text-muted mt-5 pt-5">
                    <div class="bg-secondary bg-opacity-10 d-inline-block p-4 rounded-circle mb-3">
                        <i class="bi bi-collection-play-fill" style="font-size: 3rem;"></i>
                    </div>
                    <h5 class="text-white">Chưa có video nào</h5>
                    <p class="small">Hãy đăng bài viết kèm link video để xuất hiện tại đây.</p>
                </div>

            </div>
        </div>
    </div>
</template>

<style scoped>
/* Tùy chỉnh nhỏ để giao diện Watch trông gọn hơn News Feed thường */
.cursor-pointer { cursor: pointer; }
</style>