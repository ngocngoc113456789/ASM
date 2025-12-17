<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useMessageStore } from '../../stores/messages';

const props = defineProps({ 
    receiverId: [Number, String], // ID có thể là số (user) hoặc chuỗi (nếu bạn sửa ID nhóm thành chuỗi)
    isGroup: Boolean 
});
const emit = defineEmits(['close']);

const auth = useAuthStore();
const msgStore = useMessageStore();
const content = ref('');
const chatBody = ref(null);

// Lấy thông tin người nhận HOẶC thông tin nhóm
const receiver = computed(() => {
    if (props.isGroup) {
        return msgStore.groups.find(g => g.id === props.receiverId);
    } else {
        return auth.users.find(u => u.id === props.receiverId);
    }
});

// Lấy tin nhắn
const messages = computed(() => msgStore.getMessages(auth.user.id, props.receiverId, props.isGroup));

const markRead = () => {
    msgStore.markAsRead(props.receiverId, props.isGroup);
};

// Hàm lấy avatar người gửi trong nhóm
const getSenderAvatar = (userId) => {
    return auth.users.find(u => u.id === userId)?.avatar || '';
};
const getSenderName = (userId) => {
    return auth.users.find(u => u.id === userId)?.name || '';
};

onMounted(() => { markRead(); scrollToBottom(); });
watch(messages, async () => { markRead(); await nextTick(); scrollToBottom(); }, { deep: true });

const sendMessage = () => {
    if (!content.value.trim()) return;
    msgStore.sendMessage(auth.user.id, props.receiverId, content.value, props.isGroup);
    content.value = '';
};

const scrollToBottom = () => { if (chatBody.value) chatBody.value.scrollTop = chatBody.value.scrollHeight; };
</script>

<template>
  <div class="card shadow border-0 chat-box" style="width: 330px;">
    <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center p-2 cursor-pointer" @click="markRead">
      <div class="d-flex align-items-center gap-2">
         <img :src="receiver?.avatar" class="rounded-circle border border-white" width="32" height="32">
         <div>
             <span class="fw-bold small d-block">{{ receiver?.name }}</span>
             <span v-if="isGroup" class="small text-white-50" style="font-size: 10px;">Nhóm {{ receiver?.members?.length }} thành viên</span>
         </div>
      </div>
      <button @click="$emit('close')" class="btn-close btn-close-white small"></button>
    </div>

    <div ref="chatBody" class="card-body p-2 overflow-auto" style="height: 320px; background: #f0f2f5;">
       <div v-for="msg in messages" :key="msg.id" class="d-flex flex-column mb-2">
            
            <small v-if="isGroup && msg.fromId !== auth.user.id" class="text-muted ms-5 mb-1" style="font-size: 10px;">
                {{ getSenderName(msg.fromId) }}
            </small>

            <div class="d-flex" :class="msg.fromId == auth.user.id ? 'justify-content-end' : 'justify-content-start'">
                <img v-if="msg.fromId != auth.user.id" :src="getSenderAvatar(msg.fromId)" class="rounded-circle me-1 align-self-end" width="28" height="28">

                <div class="p-2 rounded-3 text-break" style="max-width: 75%; font-size: 0.9rem;"
                     :class="msg.fromId == auth.user.id ? 'bg-primary text-white' : 'bg-white text-dark shadow-sm'">
                     {{ msg.text }}
                </div>
            </div>
       </div>
    </div>

    <div class="card-footer p-2 bg-white" @click="markRead">
        <input v-model="content" @keyup.enter="sendMessage" @focus="markRead" class="form-control form-control-sm rounded-pill bg-light border-0" placeholder="Nhập tin nhắn..." auto-focus>
    </div>
  </div>
</template>

<style scoped>
.chat-box { position: fixed; bottom: 0; right: 80px; z-index: 1060; border-radius: 8px 8px 0 0; }
.cursor-pointer { cursor: pointer; }
</style>