<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { usePostStore } from '../../stores/posts';

// Nhận groupId từ trang cha (nếu có)
const props = defineProps({ groupId: Number });

const auth = useAuthStore();
const store = usePostStore();
const content = ref('');
const imageUrl = ref('');
const videoUrl = ref('');
const showInput = ref(false);

const handlePost = () => {
    if (!content.value && !imageUrl.value && !videoUrl.value) return;
    
    // Truyền groupId vào hàm addPost
    store.addPost(content.value, imageUrl.value, videoUrl.value, props.groupId);
    
    // Reset form
    content.value = '';
    imageUrl.value = '';
    videoUrl.value = '';
    showInput.value = false;
};
</script>

<template>
    <div class="card shadow-sm mb-3 border-0 rounded-3">
        <div class="card-body">
            <div class="d-flex gap-2">
                <img :src="auth.user?.avatar" class="rounded-circle" width="40" height="40">
                <input v-model="content" @focus="showInput=true" 
                       class="form-control rounded-pill bg-light border-0" 
                       :placeholder="`Bạn đang nghĩ gì thế, ${auth.user?.name}?`">
            </div>
            
            <div v-if="showInput" class="mt-3 fade-in">
                <input v-model="imageUrl" class="form-control mb-2" placeholder="Dán link ảnh vào đây...">
                <input v-model="videoUrl" class="form-control mb-2" placeholder="Dán link video (Youtube/mp4)...">
                
                <div class="d-flex justify-content-end gap-2 mt-2">
                    <button @click="showInput=false" class="btn btn-secondary btn-sm">Hủy</button>
                    <button @click="handlePost" class="btn btn-primary btn-sm fw-bold px-4">Đăng</button>
                </div>
            </div>
            
            <div v-if="!showInput" class="d-flex justify-content-around mt-3 pt-2 border-top">
                <button class="btn btn-light btn-sm text-muted flex-grow-1"><i class="bi bi-camera-video-fill text-danger"></i> Video trực tiếp</button>
                <button @click="showInput=true" class="btn btn-light btn-sm text-muted flex-grow-1"><i class="bi bi-images text-success"></i> Ảnh/Video</button>
                <button class="btn btn-light btn-sm text-muted flex-grow-1"><i class="bi bi-emoji-smile-fill text-warning"></i> Cảm xúc</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.fade-in { animation: fadeIn 0.3s ease-in-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
</style>