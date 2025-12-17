import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useNotificationStore = defineStore('notifications', {
    state: () => ({
        notifications: JSON.parse(localStorage.getItem('notifications')) || []
    }),
    
    getters: {
        myNotifications(state) {
            const auth = useAuthStore();
            if (!auth.user) return [];
            // Lấy thông báo gửi đến mình, sắp xếp mới nhất lên đầu
            return state.notifications
                .filter(n => n.toUserId === auth.user.id)
                .reverse();
        },
        unreadCount(state) {
            const auth = useAuthStore();
            if (!auth.user) return 0;
            return state.notifications.filter(n => n.toUserId === auth.user.id && !n.read).length;
        }
    },

    actions: {
        addNotification({ type, fromUser, toUserId, postId, content }) {
            // Không thông báo nếu tự mình làm hành động với mình
            if (fromUser.id === toUserId) return;

            const newNoti = {
                id: Date.now(),
                type, // 'like', 'comment', 'share', 'friend_request'
                fromUser: { id: fromUser.id, name: fromUser.name, avatar: fromUser.avatar },
                toUserId,
                postId, // Có thể null nếu là kết bạn
                content, // Nội dung ngắn gọn (VD: "đã bình luận...")
                timestamp: new Date().toLocaleString(),
                read: false
            };

            this.notifications.push(newNoti);
            this.saveData();
        },

        markAllRead() {
            this.notifications.forEach(n => n.read = true);
            this.saveData();
        },

        saveData() {
            localStorage.setItem('notifications', JSON.stringify(this.notifications));
        }
    }
})