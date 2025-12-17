<script setup>
import NavBar from '../components/common/NavBar.vue';
import ChatBox from '../components/common/ChatBox.vue';
import { useMessageStore } from '../stores/messages';

const msgStore = useMessageStore();
</script>

<template>
  <div class="min-vh-100 d-flex flex-column">
    <NavBar />
    <main class="flex-grow-1" style="background-color: #18191a; margin-top: 56px;">
        <router-view />
    </main>

    <ChatBox v-if="msgStore.activeChatId" 
             :receiverId="msgStore.activeChatId" 
             :isGroup="msgStore.activeChatType === 'group'"
             @close="msgStore.closeChat()" />
  </div>
</template>