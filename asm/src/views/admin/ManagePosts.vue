<script setup>
import { usePostStore } from '../../stores/posts';
const store = usePostStore();

const deletePost = (id) => {
    if(confirm("Admin: Bạn chắc chắn muốn xóa bài vi phạm này?")) {
        store.deletePost(id);
    }
}
</script>

<template>
    <h3>Quản lý tất cả bài viết</h3>
    <div class="table-responsive">
        <table class="table table-striped mt-3">
            <thead class="table-dark">
                <tr>
                    <th>ID</th>
                    <th>Hình ảnh</th>
                    <th>Tiêu đề</th>
                    <th>Tác giả ID</th>
                    <th>Thao tác</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="post in store.posts" :key="post.id">
                    <td>{{ post.id }}</td>
                    <td><img :src="post.image" width="50"></td>
                    <td>{{ post.title }}</td>
                    <td>{{ post.authorId }}</td>
                    <td>
                        <button @click="deletePost(post.id)" class="btn btn-danger btn-sm">Xóa bài</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>