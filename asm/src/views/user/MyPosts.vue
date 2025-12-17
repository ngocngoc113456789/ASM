<script setup>
import { computed, ref } from 'vue';
import { usePostStore } from '../../stores/posts';
import { useAuthStore } from '../../stores/auth';

const postStore = usePostStore();
const auth = useAuthStore();

// Lọc bài viết của user hiện tại
const myPosts = computed(() => {
    return postStore.posts.filter(p => p.authorId === auth.user?.id);
});

const form = ref({ title: '', content: '', image: '' });

const createPost = () => {
    postStore.addPost({
        ...form.value,
        authorId: auth.user.id,
        image: '/images/sample-post.jpg' // Ảnh mặc định
    });
    form.value = { title: '', content: '' }; // Reset form
    alert("Đăng bài thành công!");
};

const deletePost = (id) => {
    if(confirm("Bạn có chắc muốn xóa bài này?")) {
        postStore.deletePost(id);
    }
}
</script>

<template>
    <div class="row">
        <div class="col-md-4">
            <div class="card p-3 mb-4">
                <h4>Đăng bài mới</h4>
                <form @submit.prevent="createPost">
                    <input v-model="form.title" class="form-control mb-2" placeholder="Tiêu đề bài viết" required>
                    <textarea v-model="form.content" class="form-control mb-2" rows="4" placeholder="Nội dung..." required></textarea>
                    <button class="btn btn-primary w-100">Đăng bài</button>
                </form>
            </div>
        </div>

        <div class="col-md-8">
            <h4>Bài viết của tôi</h4>
            <table class="table">
                <thead><tr><th>Tiêu đề</th><th>Hành động</th></tr></thead>
                <tbody>
                    <tr v-for="post in myPosts" :key="post.id">
                        <td>{{ post.title }}</td>
                        <td>
                            <button @click="deletePost(post.id)" class="btn btn-danger btn-sm">Xóa</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>