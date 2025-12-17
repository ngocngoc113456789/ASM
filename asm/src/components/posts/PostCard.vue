<script setup>
import { computed, ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { usePostStore } from '../../stores/posts';
import { useMessageStore } from '../../stores/messages';
import { useNotificationStore } from '../../stores/notifications'; 

const props = defineProps({ post: Object });
const auth = useAuthStore();
const store = usePostStore();
const msgStore = useMessageStore();
const notiStore = useNotificationStore(); 

const commentText = ref('');
const showCommentBox = ref(false);
const showShareMenu = ref(false);

// Đã cập nhật fallback ID = 0 để tránh lỗi nếu không tìm thấy user
const author = computed(() => auth.users.find(u => u.id === props.post.authorId) || {id: 0, name: 'Unknown', avatar: ''});
const isLiked = computed(() => props.post.likes?.includes(auth.user?.id));

// Hàm gửi bài viết cho bạn bè
const sendPostToFriend = (friendId, friendName) => {
    const messageContent = `Đã chia sẻ bài viết của ${author.value.name}: "${props.post.content}"`;
    
    // Gửi tin nhắn
    msgStore.sendMessage(auth.user.id, friendId, messageContent);
    
    // Gửi thông báo
    notiStore.addNotification({
        type: 'share',
        fromUser: auth.user,
        toUserId: friendId,
        postId: props.post.id,
        content: `đã chia sẻ một bài viết với bạn qua tin nhắn.`
    });
    
    alert(`Đã gửi bài viết cho ${friendName}!`);
    showShareMenu.value = false;
};

// Hàm Like
const toggleLike = () => {
    if (!auth.isAuthenticated) return alert("Cần đăng nhập!");
    store.toggleLike(props.post.id, auth.user.id);
    
    if (!isLiked.value) { 
        notiStore.addNotification({
            type: 'like',
            fromUser: auth.user,
            toUserId: props.post.authorId,
            postId: props.post.id,
            content: `đã bày tỏ cảm xúc về bài viết của bạn.`
        });
    }
};

const sendComment = () => {
    if (!commentText.value) return;
    store.addComment(props.post.id, {
        userId: auth.user.id,
        content: commentText.value,
        createdAt: new Date().toLocaleTimeString()
    });
    
    notiStore.addNotification({
        type: 'comment',
        fromUser: auth.user,
        toUserId: props.post.authorId,
        postId: props.post.id,
        content: `đã bình luận về bài viết của bạn: "${commentText.value}"`
    });

    commentText.value = '';
};

const handleImageError = (e) => { e.target.style.display = 'none'; };
</script>

<template>
    <div class="card shadow-sm mb-3 border-0 rounded-3 position-relative">
        <div class="card-body pb-0">
            <router-link :to="'/profile/' + author.id" class="d-flex align-items-center mb-2 text-decoration-none text-reset">
                <img :src="author.avatar" class="rounded-circle me-2" width="40" height="40">
                <div>
                    <h6 class="mb-0 fw-bold">{{ author.name }}</h6>
                    <small class="text-muted" style="font-size: 12px">{{ post.createdAt }} <i class="bi bi-globe"></i></small>
                </div>
            </router-link>
            
            <p class="card-text">{{ post.content }}</p>
        </div>

        <div v-if="post.video" class="ratio ratio-16x9 mt-2 bg-black">
            <iframe v-if="post.video.includes('youtube')" :src="post.video.replace('watch?v=', 'embed/')" allowfullscreen></iframe>
            <video v-else controls :src="post.video" class="w-100"></video>
        </div>
        
        <img v-else-if="post.image" :src="post.image" @error="handleImageError" class="w-100 mt-2" style="object-fit: cover;">

        <div class="card-body py-1">
            <div class="d-flex justify-content-between text-muted small mb-2">
                <span><i class="bi bi-hand-thumbs-up-fill text-primary"></i> {{ post.likes?.length || 0 }}</span>
                <span>{{ post.comments?.length || 0 }} bình luận</span>
            </div>
            <hr class="my-1 border-secondary">
            
            <div class="d-flex justify-content-between position-relative">
                <button @click="toggleLike" class="btn btn-light flex-grow-1" :class="{'text-primary fw-bold': isLiked}">
                    <i class="bi" :class="isLiked ? 'bi-hand-thumbs-up-fill' : 'bi-hand-thumbs-up'"></i> Thích
                </button>
                <button @click="showCommentBox = !showCommentBox" class="btn btn-light flex-grow-1"><i class="bi bi-chat"></i> Bình luận</button>
                
                <div class="btn-group flex-grow-1">
                    <button @click="showShareMenu = !showShareMenu" class="btn btn-light w-100"><i class="bi bi-share"></i> Chia sẻ</button>
                    
                    <ul v-if="showShareMenu" class="dropdown-menu show shadow border-0 p-2 dropdown-dark" 
                        style="position: absolute; bottom: 100%; right: 0; min-width: 250px; background-color: #242526;">
                        <li class="dropdown-header text-muted">Gửi bằng Messenger</li>
                        <li v-for="u in auth.users" :key="u.id" v-show="u.id !== auth.user.id">
                            <button @click="sendPostToFriend(u.id, u.name)" class="dropdown-item d-flex align-items-center rounded py-2 text-white hover-dark">
                                <img :src="u.avatar" class="rounded-circle me-2" width="30">
                                <span>{{ u.name }}</span>
                                <i class="bi bi-send-fill ms-auto text-primary"></i>
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </div>

        <div v-if="showCommentBox" class="card-footer bg-transparent border-0">
            <div class="d-flex mb-2">
                <img :src="auth.user?.avatar" class="rounded-circle me-2" width="32" height="32">
                <input v-model="commentText" @keyup.enter="sendComment" class="form-control rounded-pill border-0 text-white" 
                       placeholder="Viết bình luận..." style="background-color: #3a3b3c;">
            </div>
            <div v-for="(cmt, idx) in post.comments" :key="idx" class="d-flex mb-2 ms-2">
                 <div class="p-2 px-3 rounded-3" style="background-color: #3a3b3c;">
                     <span class="fw-bold small d-block text-white">{{ auth.users.find(u=>u.id === cmt.userId)?.name }}</span>
                     <span class="small text-light">{{ cmt.content }}</span>
                 </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.hover-dark:hover { background-color: rgba(255,255,255,0.1); }
</style>