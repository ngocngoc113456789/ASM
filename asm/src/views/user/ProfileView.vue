<script setup>
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router'; 
import { useAuthStore } from '../../stores/auth';
import { usePostStore } from '../../stores/posts';
import { useMessageStore } from '../../stores/messages';
import PostCard from '../../components/posts/PostCard.vue';

const route = useRoute();
const auth = useAuthStore();
const store = usePostStore();
const msgStore = useMessageStore();

const targetId = computed(() => parseInt(route.params.id));
const targetUser = computed(() => auth.users.find(u => u.id === targetId.value));
const isMe = computed(() => auth.user && auth.user.id === targetId.value);
const userPosts = computed(() => store.posts.filter(p => p.authorId === targetId.value).reverse());

// --- LOGIC CHỈNH SỬA PROFILE ---
const showEditModal = ref(false);
const editForm = ref({
    name: '',
    avatar: '',
    cover: '', // Ảnh bìa
    bio: '',   // Giới thiệu ngắn
    location: '',
    job: ''
});

const openEditModal = () => {
    // Copy dữ liệu hiện tại vào form
    editForm.value = {
        name: auth.user.name,
        avatar: auth.user.avatar,
        cover: auth.user.cover || 'https://via.placeholder.com/1000x300', // Ảnh bìa mặc định nếu chưa có
        bio: auth.user.bio || 'Chưa có giới thiệu',
        location: auth.user.location || 'Việt Nam',
        job: auth.user.job || 'Freelancer'
    };
    showEditModal.value = true;
};

const saveProfile = () => {
    if (!editForm.value.name) return alert("Tên không được để trống!");
    
    // Gọi store để lưu
    auth.updateProfile(editForm.value);
    
    alert("Cập nhật trang cá nhân thành công!");
    showEditModal.value = false;
};

// --- LOGIC KHÁC ---
const handleMessage = () => { msgStore.openChat(targetId.value); };
const handleAddFriend = () => { auth.sendFriendRequest(targetId.value); alert("Đã gửi lời mời kết bạn!"); };

const relation = computed(() => {
    if (isMe.value) return 'ME';
    if (auth.user.friends?.includes(targetId.value)) return 'FRIEND';
    if (targetUser.value?.requests?.includes(auth.user.id)) return 'SENT';
    return 'STRANGER';
});
</script>

<template>
    <div class="container py-4">
        <div v-if="targetUser" class="row justify-content-center">
            <div class="col-12 col-md-10 col-lg-9">
                
                <div class="card border-0 shadow-sm mb-4 bg-dark text-white overflow-hidden">
                    <div :style="{ backgroundImage: `url('${targetUser.cover || 'https://via.placeholder.com/1000x300'}')` }" 
                         style="height: 250px; background-size: cover; background-position: center;">
                    </div>

                    <div class="card-body position-relative pt-0 pb-4">
                        <div class="d-flex flex-column flex-md-row align-items-center align-items-md-end" style="margin-top: -80px;">
                            <img :src="targetUser.avatar" class="rounded-circle border border-4 border-dark bg-dark" 
                                 width="160" height="160" style="object-fit: cover;">
                            
                            <div class="ms-md-4 text-center text-md-start mt-3 mt-md-0 flex-grow-1">
                                <h2 class="fw-bold mb-1">{{ targetUser.name }}</h2>
                                <p class="text-white-50 mb-1 fw-bold">{{ targetUser.bio || 'Chưa có giới thiệu' }}</p>
                                <span class="text-white-50 small">{{ targetUser.friends?.length || 0 }} bạn bè</span>
                            </div>

                            <div class="mt-3 mt-md-0 d-flex gap-2">
                                <button v-if="isMe" @click="openEditModal" class="btn btn-secondary fw-bold">
                                    <i class="bi bi-pencil-fill"></i> Chỉnh sửa
                                </button>

                                <button v-else-if="relation === 'FRIEND'" @click="handleMessage" class="btn btn-primary fw-bold">
                                    <i class="bi bi-chat-dots-fill"></i> Nhắn tin
                                </button>

                                <button v-else-if="relation === 'SENT'" class="btn btn-secondary fw-bold disabled">Đã gửi lời mời</button>

                                <button v-else @click="handleAddFriend" class="btn btn-primary fw-bold">
                                    <i class="bi bi-person-plus-fill"></i> Thêm bạn bè
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-5 mb-3">
                        <div class="card bg-dark text-white border-secondary shadow-sm p-3 sticky-top" style="top: 80px;">
                            <h5 class="fw-bold mb-3">Giới thiệu</h5>
                            <ul class="list-unstyled text-white-50 small">
                                <li class="mb-2"><i class="bi bi-geo-alt-fill me-2 text-primary"></i>Sống tại <strong>{{ targetUser.location || 'Chưa cập nhật' }}</strong></li>
                                <li class="mb-2"><i class="bi bi-briefcase-fill me-2 text-warning"></i>Làm việc tại <strong>{{ targetUser.job || 'Chưa cập nhật' }}</strong></li>
                                <li><i class="bi bi-rss-fill me-2 text-success"></i>Có <strong>{{ targetUser.friends?.length || 0 }}</strong> người theo dõi</li>
                            </ul>
                        </div>
                    </div>

                    <div class="col-md-7">
                        <h5 class="text-white fw-bold mb-3">Bài viết</h5>
                        <div v-if="userPosts.length > 0">
                            <PostCard v-for="post in userPosts" :key="post.id" :post="post" />
                        </div>
                        <div v-else class="card bg-dark text-white border-secondary p-4 text-center">
                            <p class="text-muted mb-0">Chưa có bài viết nào.</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>

        <div v-if="showEditModal" class="overlay-backdrop d-flex justify-content-center align-items-center">
            <div class="card p-4 shadow-lg border-0" style="width: 500px; background-color: var(--fb-card); color: white; max-height: 90vh; overflow-y: auto;">
                <div class="d-flex justify-content-between mb-3">
                    <h5 class="fw-bold">Chỉnh sửa trang cá nhân</h5>
                    <button @click="showEditModal = false" class="btn-close btn-close-white"></button>
                </div>

                <div class="mb-3">
                    <label class="form-label text-muted small">Tên hiển thị</label>
                    <input v-model="editForm.name" class="form-control bg-dark text-white border-secondary">
                </div>
                
                <div class="mb-3">
                    <label class="form-label text-muted small">Tiểu sử (Bio)</label>
                    <input v-model="editForm.bio" class="form-control bg-dark text-white border-secondary" placeholder="Mô tả ngắn về bạn...">
                </div>

                <div class="row">
                     <div class="col-6 mb-3">
                        <label class="form-label text-muted small">Sống tại</label>
                        <input v-model="editForm.location" class="form-control bg-dark text-white border-secondary">
                    </div>
                    <div class="col-6 mb-3">
                        <label class="form-label text-muted small">Công việc</label>
                        <input v-model="editForm.job" class="form-control bg-dark text-white border-secondary">
                    </div>
                </div>

                <div class="mb-3">
                    <label class="form-label text-muted small">Link Ảnh đại diện (Avatar)</label>
                    <input v-model="editForm.avatar" class="form-control bg-dark text-white border-secondary">
                    <div class="text-center mt-2"><img :src="editForm.avatar" class="rounded-circle border" width="60" height="60"></div>
                </div>

                <div class="mb-3">
                    <label class="form-label text-muted small">Link Ảnh bìa (Cover)</label>
                    <input v-model="editForm.cover" class="form-control bg-dark text-white border-secondary">
                    <div class="text-center mt-2"><img :src="editForm.cover" class="rounded w-100" style="height: 100px; object-fit: cover;"></div>
                </div>

                <button @click="saveProfile" class="btn btn-primary w-100 fw-bold py-2">Lưu thay đổi</button>
            </div>
        </div>

        <div v-else class="text-center text-white mt-5">
            <router-link to="/" class="btn btn-primary mt-3">Về trang chủ</router-link>
        </div>
    </div>
</template>

<style scoped>
.overlay-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0, 0, 0, 0.8); z-index: 2000; }
</style>