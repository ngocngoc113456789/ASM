<script setup>
import { usePostStore } from '../../stores/posts'
import { useAuthStore } from '../../stores/auth'
const postStore = usePostStore()
const authStore = useAuthStore()
</script>

<template>
    <h2>Tổng quan hệ thống</h2>
    <div class="row mt-4">
        <div class="col-md-4">
            <div class="card text-white bg-primary mb-3">
                <div class="card-body">
                    <h5 class="card-title">Tổng số bài viết</h5>
                    <p class="card-text fs-2">{{ postStore.posts.length }}</p>
                </div>
            </div>
        </div>
        <div class="col-md-4">
            <div class="card text-white bg-success mb-3">
                <div class="card-body">
                    <h5 class="card-title">Tổng số User</h5>
                    <p class="card-text fs-2">{{ authStore.users.length }}</p>
                </div>
            </div>
        </div>
    </div>
</template>