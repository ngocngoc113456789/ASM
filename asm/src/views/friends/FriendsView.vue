<script setup>
import { useAuthStore } from '../../stores/auth';
import { useMessageStore } from '../../stores/messages';

const auth = useAuthStore();
const msgStore = useMessageStore();

const handleMessage = (id) => {
    msgStore.openChat(id);
};

const handleUnfriend = (name, id) => {
    if (confirm(`Bạn có chắc muốn hủy kết bạn với ${name}?`)) {
        auth.unfriend(id);
    }
};
</script>

<template>
    <div class="container py-4">
        <div class="d-flex justify-content-between align-items-center mb-4">
            <h3 class="fw-bold text-white mb-0">Bạn bè</h3>
            <div class="text-muted">Tổng cộng: {{ auth.myFriends.length }} người bạn</div>
        </div>

        <div class="row g-3">
            <div v-for="friend in auth.myFriends" :key="friend.id" class="col-6 col-md-4 col-lg-3 col-xl-2">
                <div class="card h-100 bg-dark text-white border border-secondary shadow-sm overflow-hidden">
                    
                    <div style="height: 200px; overflow: hidden;">
                        <router-link :to="`/profile/${friend.id}`">
                             <img :src="friend.avatar" class="w-100 h-100" style="object-fit: cover; transition: 0.3s;">
                        </router-link>
                    </div>
                    
                    <div class="card-body p-3 d-flex flex-column">
                        <router-link :to="`/profile/${friend.id}`" class="text-decoration-none text-white">
                            <h6 class="card-title fw-bold mb-1 text-truncate hover-underline">{{ friend.name }}</h6>
                        </router-link>
                        
                        <small class="text-muted mb-3">Bạn bè</small>
                        
                        <div class="mt-auto d-flex flex-column gap-2">
                            <button @click="handleMessage(friend.id)" class="btn btn-primary btn-sm fw-bold">
                                Nhắn tin
                            </button>
                            <button @click="handleUnfriend(friend.name, friend.id)" class="btn btn-secondary btn-sm fw-bold bg-secondary bg-opacity-25 border-0">
                                Hủy kết bạn
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="auth.myFriends.length === 0" class="col-12 text-center text-muted py-5">
                <i class="bi bi-person-x" style="font-size: 4rem;"></i>
                <h5 class="mt-3">Bạn chưa có người bạn nào.</h5>
                <p>Hãy tìm kiếm và kết bạn thêm nhé!</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Hiệu ứng hover cho tên để người dùng biết là bấm được */
.hover-underline:hover {
    text-decoration: underline;
    cursor: pointer;
}
</style>