<script setup>
import { ref, onUnmounted, nextTick, computed } from 'vue';
import { usePostStore } from '../stores/posts';
import { useAuthStore } from '../stores/auth';
import { useStoryStore } from '../stores/stories';
import { useMessageStore } from '../stores/messages'; 
import CreatePostBox from '../components/posts/CreatePostBox.vue';
import PostCard from '../components/posts/PostCard.vue';

const store = usePostStore();
const auth = useAuthStore();
const storyStore = useStoryStore();
const msgStore = useMessageStore(); 

// --- LOGIC STORY ---
const showCreateStory = ref(false);
const newStoryUrl = ref('');
const newStoryMusic = ref('');
const viewingStory = ref(null);
const audioPlayer = ref(null);
let storyTimer = null;
const progressPercent = ref(0);

const getYouTubeId = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

const isYouTubeMusic = computed(() => viewingStory.value && getYouTubeId(viewingStory.value.music));

const handleCreateStory = () => {
    if (!newStoryUrl.value) return alert("Vui lòng nhập link ảnh!");
    storyStore.addStory(newStoryUrl.value, newStoryMusic.value);
    newStoryUrl.value = ''; newStoryMusic.value = '';
    showCreateStory.value = false;
    alert("Đã thêm vào tin của bạn!");
};

const openStory = async (story) => {
    viewingStory.value = story;
    progressPercent.value = 0;
    await nextTick();
    if (story.music && !getYouTubeId(story.music) && audioPlayer.value) {
        audioPlayer.value.volume = 0.5;
        try { await audioPlayer.value.play(); } catch (e) { console.log(e); }
    }
    clearInterval(storyTimer);
    storyTimer = setInterval(() => {
        progressPercent.value += 1;
        if (progressPercent.value >= 100) closeStory();
    }, 50);
};

const closeStory = () => {
    if (audioPlayer.value) {
        audioPlayer.value.pause();
        audioPlayer.value.currentTime = 0;
    }
    viewingStory.value = null;
    clearInterval(storyTimer);
    progressPercent.value = 0;
};

onUnmounted(() => clearInterval(storyTimer));
</script>

<template>
    <div class="container-fluid pt-3 position-relative">
        <div class="row justify-content-center">
            
            <div class="col-md-3 d-none d-xl-block" style="position: sticky; top: 70px; height: 100vh;">
                <div class="list-group bg-transparent">
                    <router-link :to="'/profile/' + auth.user?.id" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg">
                        <img :src="auth.user?.avatar" class="rounded-circle" width="36" height="36">
                        <span class="fw-bold text-white">{{ auth.user?.name }}</span>
                    </router-link>
                    
                    <router-link to="/friends" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg">
                        <i class="bi bi-people-fill text-primary" style="font-size: 28px;"></i> 
                        <span class="fw-bold text-white">Bạn bè</span>
                    </router-link>

                    <router-link to="/marketplace" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg">
                        <i class="bi bi-shop text-primary" style="font-size: 28px;"></i> <span class="fw-bold text-white">Marketplace</span>
                    </router-link>
                    <router-link to="/groups" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg">
                        <div class="rounded-circle bg-white d-flex justify-content-center align-items-center" style="width: 28px; height: 28px;">
                            <i class="bi bi-people-fill text-primary" style="font-size: 18px;"></i>
                        </div>
                        <span class="fw-bold text-white">Nhóm</span>
                    </router-link>
                    <a href="#" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg">
                        <i class="bi bi-clock-history text-primary" style="font-size: 28px;"></i> <span class="fw-bold text-white">Kỷ niệm</span>
                    </a>
                    <a href="#" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg">
                        <i class="bi bi-bookmark-fill text-warning" style="font-size: 28px;"></i> <span class="fw-bold text-white">Đã lưu</span>
                    </a>
                </div>
                <hr class="border-secondary mx-2">
            </div>

            <div class="col-12 col-md-8 col-lg-6 col-xl-5">
                <div class="d-flex gap-2 mb-4 overflow-auto pb-2" style="white-space: nowrap;">
                    <div @click="showCreateStory = true" class="story-card bg-secondary position-relative flex-shrink-0">
                        <img :src="auth.user?.avatar" class="w-100 h-75" style="object-fit: cover; opacity: 0.8">
                        <div class="position-absolute bottom-0 w-100 h-25 bg-dark d-flex justify-content-center">
                            <div class="bg-primary rounded-circle d-flex justify-content-center align-items-center text-white border border-4 border-dark" 
                                 style="width: 40px; height: 40px; margin-top: -20px;">
                                <i class="bi bi-plus-lg fw-bold"></i>
                            </div>
                        </div>
                        <span class="position-absolute bottom-0 text-white w-100 text-center pb-2 small fw-bold">Tạo tin</span>
                    </div>

                    <div v-for="story in storyStore.feedStories" :key="story.id" @click="openStory(story)"
                         class="story-card flex-shrink-0 position-relative">
                         <img :src="story.image" class="w-100 h-100 rounded-3" style="object-fit: cover; filter: brightness(0.8);">
                         <div v-if="story.music" class="position-absolute top-0 end-0 m-2 text-white drop-shadow">
                            <i class="bi bi-music-note-beamed"></i>
                         </div>
                         <div class="position-absolute top-0 start-0 m-2 border border-primary rounded-circle p-1">
                            <img :src="story.userAvatar" class="rounded-circle" width="30" height="30">
                         </div>
                         <span class="story-name text-white">{{ story.userName }}</span>
                    </div>
                </div>

                <CreatePostBox v-if="auth.isAuthenticated" />
                <PostCard v-for="post in store.posts" :key="post.id" :post="post" />
            </div>

            <div class="col-md-3 d-none d-lg-block">
                <h6 class="text-muted fw-bold mb-3">Người liên hệ</h6>
                <ul class="list-group bg-transparent">
                    <li v-for="u in auth.myFriends" :key="u.id" 
                        @click="msgStore.openChat(u.id)" 
                        class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 rounded hover-bg cursor-pointer">
                        <div class="position-relative">
                            <img :src="u.avatar" class="rounded-circle" width="36" height="36">
                            <span class="position-absolute bottom-0 end-0 bg-success border border-dark rounded-circle" style="width: 10px; height: 10px;"></span>
                        </div>
                        <span class="fw-bold">{{ u.name }}</span>
                    </li>
                </ul>
            </div>
        </div>

        <div v-if="showCreateStory" class="overlay-backdrop d-flex justify-content-center align-items-center">
            <div class="card p-4 shadow-lg" style="width: 400px; background: var(--fb-card); color: white;">
                <h5 class="fw-bold mb-3 text-center">Tạo tin mới</h5>
                <input v-model="newStoryUrl" class="form-control mb-3" placeholder="Link ảnh...">
                <div class="input-group mb-3">
                    <span class="input-group-text bg-secondary border-0 text-white"><i class="bi bi-youtube"></i></span>
                    <input v-model="newStoryMusic" class="form-control" placeholder="Link Youtube hoặc MP3...">
                </div>
                <div v-if="newStoryUrl" class="mb-3 text-center position-relative">
                    <img :src="newStoryUrl" class="rounded" style="max-height: 200px; max-width: 100%;">
                    <div v-if="newStoryMusic" class="position-absolute bottom-0 end-0 m-2 badge bg-success"><i class="bi bi-music-note-beamed"></i> Có nhạc</div>
                </div>
                <div class="d-flex gap-2">
                    <button @click="handleCreateStory" class="btn btn-primary flex-grow-1">Chia sẻ ngay</button>
                    <button @click="showCreateStory = false" class="btn btn-secondary">Hủy</button>
                </div>
            </div>
        </div>

        <div v-if="viewingStory" class="overlay-backdrop bg-black d-flex justify-content-center align-items-center">
            <div class="position-relative" style="width: 400px; height: 80vh;">
                <audio v-if="viewingStory.music && !isYouTubeMusic" ref="audioPlayer" :src="viewingStory.music" loop></audio>
                <iframe v-if="isYouTubeMusic" width="0" height="0" :src="`https://www.youtube.com/embed/${getYouTubeId(viewingStory.music)}?autoplay=1&controls=0&start=0`" frameborder="0" allow="autoplay" style="opacity: 0; pointer-events: none;"></iframe>
                <div class="position-absolute top-0 start-0 w-100 px-2 mt-2" style="z-index: 10;">
                    <div class="progress" style="height: 4px; background: rgba(255,255,255,0.3);">
                        <div class="progress-bar bg-white" :style="{ width: progressPercent + '%' }"></div>
                    </div>
                    <div class="d-flex align-items-center mt-2 gap-2">
                        <img :src="viewingStory.userAvatar" class="rounded-circle" width="36" height="36">
                        <div>
                            <span class="fw-bold text-white d-block" style="line-height: 1;">{{ viewingStory.userName }}</span>
                            <small v-if="viewingStory.music" class="text-white-50 d-flex align-items-center gap-1" style="font-size: 11px;">
                                <i class="bi" :class="isYouTubeMusic ? 'bi-youtube' : 'bi-music-note-beamed'"></i> 
                                {{ isYouTubeMusic ? 'Nhạc Youtube' : 'Âm thanh gốc' }}
                            </small>
                            <small v-else class="text-white-50">1 giờ</small>
                        </div>
                        <button @click="closeStory" class="btn btn-sm btn-close btn-close-white ms-auto"></button>
                    </div>
                </div>
                <img :src="viewingStory.image" class="w-100 h-100 rounded-3" style="object-fit: cover;">
                <div v-if="viewingStory.music" class="position-absolute bottom-0 end-0 m-3 text-white">
                     <div class="spinner-grow spinner-grow-sm text-light" role="status"></div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.overlay-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0, 0, 0, 0.9); z-index: 2000; }
.hover-bg:hover { background-color: rgba(255,255,255,0.1); cursor: pointer; border-radius: 8px; }
.story-card { width: 110px; height: 200px; border-radius: 10px; overflow: hidden; cursor: pointer; transition: transform 0.2s; }
.story-card:hover { transform: scale(1.02); filter: brightness(1.1); }
.story-name { position: absolute; bottom: 8px; left: 8px; font-weight: bold; font-size: 0.85rem; text-shadow: 1px 1px 2px black; }
</style>