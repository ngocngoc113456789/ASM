<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useMessageStore } from '../../stores/messages';
import { useNotificationStore } from '../../stores/notifications';
import { useRouter } from 'vue-router';

const auth = useAuthStore();
const msgStore = useMessageStore();
const notiStore = useNotificationStore();
const router = useRouter();

const showMessenger = ref(false);
const showNoti = ref(false);
const searchQuery = ref('');
const showSearchResults = ref(false);

// --- LOGIC TẠO NHÓM ---
const showCreateGroupModal = ref(false);
const newGroupName = ref('');
const selectedFriends = ref([]);

const createGroup = () => {
    if (!newGroupName.value) return alert("Vui lòng nhập tên nhóm!");
    if (selectedFriends.value.length < 1) return alert("Chọn ít nhất 1 người bạn!");

    const members = [auth.user.id, ...selectedFriends.value];
    const group = msgStore.createGroup(newGroupName.value, members);
    
    showCreateGroupModal.value = false;
    newGroupName.value = '';
    selectedFriends.value = [];
    msgStore.openChat(group.id, 'group');
    showMessenger.value = false;
};

// --- LOGIC KHÁC ---
const confirmFriend = (n) => { auth.acceptFriendRequest(n.fromUser.id); n.read = true; notiStore.saveData(); };
const deleteRequest = (n) => { auth.rejectFriendRequest(n.fromUser.id); n.read = true; notiStore.saveData(); };

const handleMessage = (id, type = 'user') => {
    msgStore.openChat(id, type);
    showMessenger.value = false;
    showSearchResults.value = false;
};

const searchResults = computed(() => {
    if (!searchQuery.value) return [];
    return auth.users.filter(u => u.id !== auth.user.id && u.name.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

const checkRelation = (u) => {
    if (auth.user.friends?.includes(u.id)) return 'FRIEND';
    if (u.requests?.includes(auth.user.id)) return 'SENT';
    return 'STRANGER';
};

const handleAddFriend = (id) => {
    auth.sendFriendRequest(id);
    notiStore.addNotification({ type: 'friend_request', fromUser: auth.user, toUserId: id, content: 'đã gửi lời mời.' });
    alert("Đã gửi!");
};

const getLastMessage = (id, isGroup) => {
    const msgs = msgStore.getMessages(auth.user.id, id, isGroup);
    if(msgs.length === 0) return { text: isGroup ? 'Nhóm mới tạo' : 'Các bạn là bạn bè', time: '' };
    const lastMsg = msgs[msgs.length - 1];
    let content = lastMsg.text.length > 20 ? lastMsg.text.substring(0, 20) + '...' : lastMsg.text;
    
    if (isGroup) {
        const sender = auth.users.find(u => u.id === lastMsg.fromId);
        return { text: `${sender?.name || 'Ai đó'}: ${content}`, time: '' };
    }
    return { text: (lastMsg.fromId === auth.user.id ? 'Bạn: ' : '') + content, time: '' };
};

const hasUnread = (id, isGroup) => {
    const msgs = msgStore.getMessages(auth.user.id, id, isGroup);
    const last = msgs[msgs.length - 1];
    return last && !last.readBy?.includes(auth.user.id);
};

const hasRequestFrom = (userId) => auth.user?.requests?.includes(userId);
const handleLogout = () => { auth.logout(); };
</script>

<template>
  <nav class="navbar-fb d-flex justify-content-between align-items-center">
    <div class="d-flex align-items-center gap-2 position-relative">
      <router-link to="/"><img src="/src/assets/logo.svg" width="40" height="40"></router-link>
      <div class="search-wrapper d-none d-xl-block position-relative">
        <i class="bi bi-search search-icon"></i>
        <input type="text" class="search-bar" placeholder="Tìm kiếm" v-model="searchQuery" @focus="showSearchResults=true" @blur="setTimeout(()=>showSearchResults=false,200)">
        
        <div v-if="showSearchResults && searchQuery" class="dropdown-menu show shadow-lg p-0 dropdown-search">
             <div v-for="u in searchResults" :key="u.id" class="list-group-item bg-transparent d-flex align-items-center gap-2 p-2 hover-bg">
                 <router-link :to="`/profile/${u.id}`" class="d-flex align-items-center gap-2 text-decoration-none flex-grow-1">
                     <img :src="u.avatar" class="rounded-circle" width="40" height="40">
                     <span class="fw-bold text-white">{{ u.name }}</span>
                 </router-link>

                 <button v-if="checkRelation(u)==='FRIEND'" @click="handleMessage(u.id)" class="btn btn-primary btn-sm rounded-pill">Nhắn tin</button>
                 <button v-else-if="checkRelation(u)==='SENT'" class="btn btn-secondary btn-sm rounded-pill disabled">Đã gửi</button>
                 <button v-else @click="handleAddFriend(u.id)" class="btn btn-primary btn-sm rounded-pill">Thêm bạn</button>
             </div>
        </div>
      </div>
    </div>

    <div class="d-flex h-100 d-none d-md-flex">
      <router-link to="/" class="nav-icon-btn" active-class="" exact-active-class="active"><i class="bi bi-house-door-fill"></i></router-link>
      <router-link to="/watch" class="nav-icon-btn"><i class="bi bi-play-btn"></i></router-link>
      <router-link to="/marketplace" class="nav-icon-btn"><i class="bi bi-shop"></i></router-link>
      <router-link to="/groups" class="nav-icon-btn"><i class="bi bi-people"></i></router-link>
      <router-link to="/gaming" class="nav-icon-btn"><i class="bi bi-controller"></i></router-link>
    </div>

    <div class="d-flex align-items-center gap-2 position-relative" v-if="auth.isAuthenticated">
      
      <div class="position-relative">
          <div @click="showMessenger=!showMessenger; showNoti=false" class="circle-btn position-relative" :class="{ 'active-btn': showMessenger }">
              <i class="bi bi-messenger"></i>
              <span v-if="msgStore.unreadCount > 0" class="position-absolute badge rounded-pill bg-danger" style="top: -5px; right: -5px;">{{ msgStore.unreadCount }}</span>
          </div>

          <div v-if="showMessenger" class="dropdown-menu show shadow-lg p-0 dropdown-box">
              <div class="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center">
                  <h5 class="mb-0 fw-bold text-white">Chat</h5>
                  <button @click="showCreateGroupModal = true" class="btn btn-sm btn-light fw-bold rounded-pill">
                      <i class="bi bi-people-fill"></i> Tạo nhóm
                  </button>
              </div>
              <div class="list-group list-group-flush scroll-box">
                  <div v-for="g in msgStore.myGroups" :key="'g-'+g.id" @click="handleMessage(g.id, 'group')" class="list-group-item bg-transparent d-flex gap-2 p-2 hover-bg cursor-pointer" :class="{ 'bg-dark-highlight': hasUnread(g.id, true) }">
                      <div class="position-relative"><img :src="g.avatar" class="rounded-circle" width="50" height="50"></div>
                      <div class="w-100 overflow-hidden"><span class="fw-bold text-white d-block">{{ g.name }}</span><small class="d-block text-truncate text-muted">{{ getLastMessage(g.id, true).text }}</small></div>
                      <div v-if="hasUnread(g.id, true)" class="ms-auto bg-primary rounded-circle align-self-center flex-shrink-0" style="width: 10px; height: 10px;"></div>
                  </div>
                  <div v-for="f in auth.myFriends" :key="'f-'+f.id" @click="handleMessage(f.id, 'user')" class="list-group-item bg-transparent d-flex gap-2 p-2 hover-bg cursor-pointer" :class="{ 'bg-dark-highlight': hasUnread(f.id, false) }">
                      <div class="position-relative"><img :src="f.avatar" class="rounded-circle" width="50" height="50"></div>
                      <div class="w-100 overflow-hidden"><span class="fw-bold text-white d-block">{{ f.name }}</span><small class="d-block text-truncate text-muted">{{ getLastMessage(f.id, false).text }}</small></div>
                      <div v-if="hasUnread(f.id, false)" class="ms-auto bg-primary rounded-circle align-self-center flex-shrink-0" style="width: 10px; height: 10px;"></div>
                  </div>
              </div>
          </div>
      </div>

      <div class="position-relative">
          <div @click="showNoti=!showNoti; showMessenger=false" class="circle-btn position-relative" :class="{ 'active-btn': showNoti }">
              <i class="bi bi-bell-fill"></i>
              <span v-if="notiStore.unreadCount > 0" class="position-absolute badge rounded-pill bg-danger" style="top: -5px; right: -5px;">{{ notiStore.unreadCount }}</span>
          </div>
          <div v-if="showNoti" class="dropdown-menu show shadow-lg p-0 dropdown-box">
              <div class="p-3 border-bottom border-secondary d-flex justify-content-between"><h5 class="mb-0 fw-bold text-white">Thông báo</h5><button @click="notiStore.markAllRead()" class="btn btn-sm text-primary">Đã đọc</button></div>
              <div class="list-group list-group-flush scroll-box">
                  <div v-for="n in notiStore.myNotifications" :key="n.id" class="list-group-item bg-transparent d-flex gap-2 p-2 hover-bg" :class="{ 'bg-dark-highlight': !n.read }">
                      <div class="position-relative">
                          <img :src="n.fromUser.avatar" class="rounded-circle" width="56" height="56">
                          <span class="position-absolute bottom-0 end-0 rounded-circle d-flex justify-content-center align-items-center bg-primary" style="width: 24px; height: 24px;">
                              <i class="bi text-white small" :class="{'bi-person-plus-fill': n.type==='friend_request', 'bi-hand-thumbs-up-fill': n.type!=='friend_request'}"></i>
                          </span>
                      </div>
                      <div class="flex-grow-1 ps-1">
                          <span class="text-white text-wrap" style="font-size: 0.95rem;"><strong>{{ n.fromUser.name }}</strong> {{ n.content }}</span>
                          <div class="text-primary small fw-bold mt-1">{{ n.timestamp }}</div>
                          <div v-if="n.type === 'friend_request' && hasRequestFrom(n.fromUser.id)" class="d-flex gap-2 mt-2">
                              <button @click.stop="confirmFriend(n)" class="btn btn-primary btn-sm flex-grow-1 fw-bold">Xác nhận</button>
                              <button @click.stop="deleteRequest(n)" class="btn btn-secondary btn-sm flex-grow-1 fw-bold">Xóa</button>
                          </div>
                      </div>
                      <div v-if="!n.read" class="ms-auto bg-primary rounded-circle align-self-center" style="width: 12px; height: 12px;"></div>
                  </div>
              </div>
          </div>
      </div>

      <div class="dropdown">
          <div data-bs-toggle="dropdown">
              <img :src="auth.user?.avatar" class="rounded-circle" width="40" height="40" style="cursor: pointer;">
          </div>
          <ul class="dropdown-menu dropdown-menu-end dropdown-menu-dark shadow mt-2">
              <li><router-link :to="`/profile/${auth.user?.id}`" class="dropdown-item">Trang cá nhân</router-link></li>
              <li><hr class="dropdown-divider border-secondary"></li>
              <li><button @click="handleLogout" class="dropdown-item text-danger">Đăng xuất</button></li>
          </ul>
      </div>
    </div>
  </nav>

  <div v-if="showCreateGroupModal" class="overlay-backdrop d-flex justify-content-center align-items-center">
      <div class="card p-4 shadow-lg border-0" style="width: 400px; background-color: var(--fb-card); color: white;">
          <div class="d-flex justify-content-between mb-3">
              <h5 class="fw-bold">Tạo nhóm chat</h5>
              <button @click="showCreateGroupModal = false" class="btn-close btn-close-white"></button>
          </div>
          <input v-model="newGroupName" class="form-control mb-3 bg-dark text-white border-secondary" placeholder="Đặt tên nhóm...">
          <h6 class="small text-muted">Chọn thành viên:</h6>
          <div class="list-group mb-3 overflow-auto" style="max-height: 200px;">
              <label v-for="f in auth.myFriends" :key="f.id" class="list-group-item bg-transparent text-white border-0 d-flex gap-2 align-items-center">
                  <input type="checkbox" :value="f.id" v-model="selectedFriends" class="form-check-input">
                  <img :src="f.avatar" width="30" class="rounded-circle">
                  <span>{{ f.name }}</span>
              </label>
          </div>
          <button @click="createGroup" class="btn btn-primary w-100 fw-bold">Tạo nhóm</button>
      </div>
  </div>
  <div style="height: 56px;"></div>
</template>

<style scoped>
.active-btn { background-color: rgba(45, 136, 255, 0.2); color: #2d88ff; }
.dropdown-box { position: absolute; right: 0; top: 50px; width: 360px; background-color: var(--fb-card); border: 1px solid #333; z-index: 1050; }
.dropdown-search { position: absolute; top: 100%; left: 0; width: 300px; background-color: var(--fb-card); border: 1px solid #333; z-index: 1050; }
.scroll-box { max-height: 400px; overflow-y: auto; }
.overlay-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0,0,0,0.8); z-index: 2000; }
.nav-icon-btn.active { color: #2d88ff !important; position: relative; }
.nav-icon-btn.active::after { content: ''; position: absolute; bottom: -12px; left: 0; width: 100%; height: 3px; background-color: #2d88ff; }
.bg-dark-highlight { background-color: rgba(45, 136, 255, 0.1); }
</style>