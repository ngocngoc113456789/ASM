import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useMessageStore = defineStore('messages', {
    state: () => ({
        messages: JSON.parse(localStorage.getItem('messages')) || [],
        // Thêm danh sách nhóm
        groups: JSON.parse(localStorage.getItem('chat_groups')) || [], 
        activeChatId: null,
        activeChatType: 'user' // 'user' hoặc 'group'
    }),

    getters: {
        unreadCount(state) {
            const auth = useAuthStore();
            if (!auth.user) return 0;
            // Đếm tin nhắn chưa đọc (cả cá nhân và nhóm)
            return state.messages.filter(m => 
                (m.toId === auth.user.id || (m.isGroup && this.myGroupIds.includes(m.toId))) 
                && !m.readBy?.includes(auth.user.id)
            ).length;
        },
        // Lấy danh sách ID các nhóm mình tham gia
        myGroupIds(state) {
            const auth = useAuthStore();
            if (!auth.user) return [];
            return state.groups.filter(g => g.members.includes(auth.user.id)).map(g => g.id);
        },
        // Lấy danh sách Object nhóm mình tham gia
        myGroups(state) {
            const auth = useAuthStore();
            if (!auth.user) return [];
            return state.groups.filter(g => g.members.includes(auth.user.id));
        }
    },
    
    actions: {
        // Gửi tin nhắn (Hỗ trợ cả nhóm)
        sendMessage(fromId, toId, text, isGroup = false) {
            const newMsg = {
                id: Date.now(),
                fromId,
                toId, // Nếu là nhóm thì toId là GroupID
                text,
                timestamp: new Date().toLocaleTimeString(),
                isGroup: isGroup,
                readBy: [fromId] // Người gửi auto đã đọc
            };
            this.messages.push(newMsg);
            this.saveData();
        },

        // Tạo nhóm mới
        createGroup(groupName, memberIds) {
            const newGroup = {
                id: Date.now(), // ID nhóm dạng số
                name: groupName,
                members: memberIds,
                avatar: `https://ui-avatars.com/api/?name=${groupName}&background=random&rounded=true`
            };
            this.groups.push(newGroup);
            localStorage.setItem('chat_groups', JSON.stringify(this.groups));
            return newGroup;
        },

        getMessages(currentUserId, targetId, isGroup = false) {
            if (isGroup) {
                // Lấy tin nhắn của nhóm
                return this.messages.filter(m => m.toId === targetId && m.isGroup);
            } else {
                // Lấy tin nhắn cá nhân
                return this.messages.filter(m => 
                    !m.isGroup &&
                    ((m.fromId == currentUserId && m.toId == targetId) || 
                     (m.fromId == targetId && m.toId == currentUserId))
                );
            }
        },

        markAsRead(targetId, isGroup = false) {
            const auth = useAuthStore();
            if (!auth.user) return;

            let hasChange = false;
            this.messages.forEach(msg => {
                const isRelevant = isGroup 
                    ? (msg.toId == targetId && msg.isGroup) 
                    : (!msg.isGroup && msg.fromId == targetId && msg.toId == auth.user.id);

                if (isRelevant) {
                    if (!msg.readBy) msg.readBy = [];
                    if (!msg.readBy.includes(auth.user.id)) {
                        msg.readBy.push(auth.user.id);
                        hasChange = true;
                    }
                }
            });
            if (hasChange) this.saveData();
        },

        openChat(id, type = 'user') {
            this.activeChatId = id;
            this.activeChatType = type;
            this.markAsRead(id, type === 'group');
        },

        closeChat() {
            this.activeChatId = null;
        },

        saveData() {
            localStorage.setItem('messages', JSON.stringify(this.messages));
        }
    }
})