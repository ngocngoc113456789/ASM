<script setup>
import { useAuthStore } from '../../stores/auth'
const auth = useAuthStore()
</script>

<template>
    <h3>Quản lý người dùng</h3>
    <table class="table table-bordered mt-3">
        <thead>
            <tr><th>ID</th><th>Tên</th><th>Email</th><th>Vai trò</th></tr>
        </thead>
        <tbody>
            <tr v-for="user in auth.users" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                    <span :class="user.role === 'admin' ? 'badge bg-danger' : 'badge bg-secondary'">
                        {{ user.role }}
                    </span>
                </td>
            </tr>
        </tbody>
    </table>
</template>