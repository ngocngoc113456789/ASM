<script setup>
import { useRoute } from 'vue-router';
import { computed, ref } from 'vue';
import { usePostStore } from '../stores/posts';
import { useAuthStore } from '../stores/auth';
import CommentList from '../components/posts/CommentList.vue';
import CommentForm from '../components/posts/CommentForm.vue';

const route = useRoute();
const postStore = usePostStore();
const auth = useAuthStore();

const post = computed(() => postStore.posts.find(p => p.id == route.params.id));

// Dữ liệu bình luận giả lập
const comments = ref([
    { user: 'Nguyễn Văn A', content: 'Bài viết rất hữu ích!', date: '2025-10-20' }
]);

const handleAddComment = (content) => {
    if (!auth.isAuthenticated) return alert("Vui lòng đăng nhập!");
    
    comments.value.push({
        user: auth.user.name,
        content: content,
        date: new Date().toLocaleDateString()
    });
};
</script>

<template>
    <div v-if="post" class="container mt-4">
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb">
                <li class="breadcrumb-item"><router-link to="/">Trang chủ</router-link></li>
                <li class="breadcrumb-item active">{{ post.title }}</li>
            </ol>
        </nav>

        <h1 class="mb-3">{{ post.title }}</h1>
        <img :src="post.image" class="w-100 rounded mb-4" style="max-height: 400px; object-fit: cover;">
        
        <div class="content mb-5">
            {{ post.content }}
        </div>

        <hr>

        <div class="row">
            <div class="col-md-8">
                <CommentForm @submit-comment="handleAddComment" v-if="auth.isAuthenticated" />
                <div v-else class="alert alert-warning">
                    <router-link to="/auth/login">Đăng nhập</router-link> để bình luận.
                </div>
                
                <CommentList :comments="comments" />
            </div>
        </div>
    </div>
    
    <div v-else class="text-center py-5">
        <h3>Không tìm thấy bài viết</h3>
        <router-link to="/" class="btn btn-primary">Quay lại trang chủ</router-link>
    </div>
</template>