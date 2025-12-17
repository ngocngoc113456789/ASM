<script setup>
import { ref, computed } from 'vue';
import { useGroupStore } from '../../stores/group';
import { useAuthStore } from '../../stores/auth';
import { usePostStore } from '../../stores/posts';
import { useMessageStore } from '../../stores/messages';
import { useNotificationStore } from '../../stores/notifications';
import PostCard from '../../components/posts/PostCard.vue';
import CreatePostBox from '../../components/posts/CreatePostBox.vue';

const groupStore = useGroupStore();
const auth = useAuthStore();
const postStore = usePostStore();
const msgStore = useMessageStore();
const notiStore = useNotificationStore();

// --- STATE ---
const selectedGroup = ref(null);
const showCreateModal = ref(false);
const newGroupForm = ref({ name: '', desc: '', image: '' });
const searchQuery = ref(''); // 1. Biến lưu từ khóa tìm kiếm

// --- COMPUTED ---

// 2. Lọc danh sách "Nhóm của bạn" theo từ khóa
const filteredMyGroups = computed(() => {
    if (!searchQuery.value) return groupStore.myGroups;
    return groupStore.myGroups.filter(g => 
        g.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
});

// 3. Lọc danh sách "Gợi ý" theo từ khóa
const filteredSuggestedGroups = computed(() => {
    if (!searchQuery.value) return groupStore.suggestedGroups;
    return groupStore.suggestedGroups.filter(g => 
        g.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
});

const feedPosts = computed(() => {
    if (selectedGroup.value) {
        return postStore.posts.filter(p => p.groupId === selectedGroup.value.id);
    } else {
        const myGroupIds = groupStore.myGroups.map(g => g.id);
        return postStore.posts.filter(p => myGroupIds.includes(p.groupId));
    }
});

// --- ACTIONS ---
const selectGroup = (group) => { selectedGroup.value = group; };
const goBack = () => { selectedGroup.value = null; };

const handleCreateGroup = () => {
    if (!newGroupForm.value.name) return alert("Vui lòng nhập tên nhóm!");
    if (!newGroupForm.value.image) newGroupForm.value.image = `https://ui-avatars.com/api/?name=${newGroupForm.value.name}&background=random`;
    
    groupStore.createGroup(newGroupForm.value);
    alert("Tạo nhóm thành công!");
    showCreateModal.value = false;
    newGroupForm.value = { name: '', desc: '', image: '' };
};

const handleJoin = (group) => {
    groupStore.joinGroup(group.id);
    alert(`Đã tham gia nhóm ${group.name}`);
};

const openGroupChat = () => {
    if (!selectedGroup.value) return;
    let chatGroup = msgStore.groups.find(g => g.name === selectedGroup.value.name);
    if (!chatGroup) {
        chatGroup = msgStore.createGroup(selectedGroup.value.name, selectedGroup.value.members);
    } else {
        chatGroup.members = selectedGroup.value.members; 
        msgStore.saveData();
    }
    msgStore.openChat(chatGroup.id, 'group');
};

const inviteFriends = () => {
    if (!selectedGroup.value) return;
    const friendsNotInGroup = auth.myFriends.filter(f => !selectedGroup.value.members.includes(f.id));
    if (friendsNotInGroup.length === 0) return alert("Tất cả bạn bè của bạn đã ở trong nhóm này rồi!");

    friendsNotInGroup.forEach(friend => {
        notiStore.addNotification({
            type: 'group_invite',
            fromUser: auth.user,
            toUserId: friend.id,
            content: `đã mời bạn tham gia nhóm "${selectedGroup.value.name}"`
        });
    });
    alert(`Đã gửi lời mời đến ${friendsNotInGroup.length} người bạn!`);
};
</script>

<template>
    <div class="container-fluid py-3">
        <div class="row justify-content-center">
            
            <div class="col-md-3 d-none d-lg-block" style="height: calc(100vh - 70px); position: sticky; top: 70px; overflow-y: auto;">
                <div class="mb-3">
                    <h4 class="fw-bold text-white mb-3">Nhóm</h4>
                    
                    <div class="input-group mb-3">
                        <span class="input-group-text bg-dark border-secondary text-white"><i class="bi bi-search"></i></span>
                        <input v-model="searchQuery" type="text" class="form-control bg-dark text-white border-secondary" placeholder="Tìm kiếm nhóm...">
                    </div>

                    <button @click="showCreateModal = true" class="btn btn-primary w-100 fw-bold mb-3"><i class="bi bi-plus-lg"></i> Tạo nhóm mới</button>
                </div>
                <hr class="border-secondary">
                
                <div @click="goBack" class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg rounded cursor-pointer" :class="{'active-group': !selectedGroup}">
                    <div class="rounded-circle bg-secondary bg-opacity-25 d-flex justify-content-center align-items-center" style="width: 48px; height: 48px;">
                        <i class="bi bi-newspaper text-white fs-4"></i>
                    </div>
                    <span class="fw-bold text-white">Bảng tin của bạn</span>
                </div>

                <h6 class="fw-bold text-white mt-3 mb-2">Nhóm của bạn</h6>
                <div class="list-group bg-transparent">
                    <div v-for="g in filteredMyGroups" :key="g.id" @click="selectGroup(g)" 
                         class="list-group-item bg-transparent border-0 d-flex align-items-center gap-3 p-2 hover-bg rounded cursor-pointer"
                         :class="{'active-group': selectedGroup?.id === g.id}">
                        <img :src="g.image" class="rounded-3" width="48" height="48" style="object-fit: cover;">
                        <div class="overflow-hidden">
                            <span class="fw-bold text-white d-block text-truncate">{{ g.name }}</span>
                            <small class="text-muted">Cập nhật mới nhất</small>
                        </div>
                    </div>
                     <div v-if="filteredMyGroups.length === 0" class="text-muted small">
                         {{ searchQuery ? 'Không tìm thấy nhóm nào.' : 'Bạn chưa tham gia nhóm nào.' }}
                     </div>
                </div>
            </div>

            <div class="col-12 col-md-8 col-lg-6 col-xl-6">
                <div v-if="selectedGroup" class="card bg-dark text-white border-secondary mb-4">
                    <img :src="selectedGroup.image" class="card-img-top" style="height: 200px; object-fit: cover; opacity: 0.8;">
                    <div class="card-body">
                        <h2 class="fw-bold">{{ selectedGroup.name }}</h2>
                        <p class="text-white-50">{{ selectedGroup.desc }}</p>
                        <div class="d-flex gap-2 border-top border-secondary pt-3">
                            <span class="fw-bold">{{ selectedGroup.members.length }} thành viên</span>
                        </div>
                        <div class="d-flex gap-2 mt-3">
                            <button class="btn btn-primary fw-bold flex-grow-1"><i class="bi bi-people-fill"></i> Đã tham gia</button>
                            <button @click="inviteFriends" class="btn btn-secondary fw-bold flex-grow-1"><i class="bi bi-share-fill"></i> Mời</button>
                            <button @click="openGroupChat" class="btn btn-success fw-bold flex-grow-1"><i class="bi bi-chat-dots-fill"></i> Chat nhóm</button>
                        </div>
                    </div>
                </div>

                <CreatePostBox v-if="selectedGroup" :groupId="selectedGroup.id" />
                <h5 v-else class="fw-bold text-white mb-3">Hoạt động gần đây từ các nhóm</h5>

                <div v-if="feedPosts.length > 0">
                    <PostCard v-for="post in feedPosts" :key="post.id" :post="post" />
                </div>
                <div v-else class="text-center text-muted py-5">
                    <i class="bi bi-card-image display-4"></i>
                    <p class="mt-2">Chưa có bài viết nào.</p>
                </div>
            </div>

            <div class="col-md-3 d-none d-xl-block">
                <h6 class="text-muted fw-bold mb-3">Gợi ý cho bạn</h6>
                <div class="list-group bg-transparent">
                    <div v-for="g in filteredSuggestedGroups" :key="g.id" class="card bg-dark text-white border-secondary mb-3">
                        <img :src="g.image" class="card-img-top" style="height: 120px; object-fit: cover;">
                        <div class="card-body p-3">
                            <h6 class="fw-bold text-truncate">{{ g.name }}</h6>
                            <p class="small text-muted mb-2 text-truncate">{{ g.desc }}</p>
                            <button @click="handleJoin(g)" class="btn btn-primary btn-sm w-100 fw-bold">Tham gia</button>
                        </div>
                    </div>
                    <div v-if="filteredSuggestedGroups.length === 0" class="text-muted small text-center">
                        {{ searchQuery ? 'Không tìm thấy nhóm gợi ý nào.' : 'Không có nhóm mới.' }}
                    </div>
                </div>
            </div>

        </div>

        <div v-if="showCreateModal" class="overlay-backdrop d-flex justify-content-center align-items-center">
            <div class="card p-4 shadow-lg border-0" style="width: 500px; background-color: var(--fb-card); color: white;">
                <div class="d-flex justify-content-between mb-3">
                    <h5 class="fw-bold">Tạo nhóm mới</h5>
                    <button @click="showCreateModal = false" class="btn-close btn-close-white"></button>
                </div>
                <div class="mb-3">
                    <label class="form-label">Tên nhóm</label>
                    <input v-model="newGroupForm.name" class="form-control bg-dark text-white border-secondary">
                </div>
                <div class="mb-3">
                    <label class="form-label">Mô tả</label>
                    <textarea v-model="newGroupForm.desc" class="form-control bg-dark text-white border-secondary" rows="3"></textarea>
                </div>
                <div class="mb-3">
                    <label class="form-label">Ảnh bìa (Link)</label>
                    <input v-model="newGroupForm.image" class="form-control bg-dark text-white border-secondary">
                </div>
                <button @click="handleCreateGroup" class="btn btn-primary w-100 fw-bold py-2">Tạo nhóm</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.overlay-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0, 0, 0, 0.8); z-index: 2000; }
.hover-bg:hover { background-color: rgba(255,255,255,0.1); }
.active-group { background-color: rgba(45, 136, 255, 0.2) !important; border-radius: 8px; }
.cursor-pointer { cursor: pointer; }
</style>