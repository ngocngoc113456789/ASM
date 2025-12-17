import { defineStore } from 'pinia'
import db from '../data/db.json'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        users: JSON.parse(localStorage.getItem('users_data')) || db.users,
        user: JSON.parse(localStorage.getItem('user')) || null
    }),
    
    getters: {
        isAuthenticated: (state) => !!state.user,
        isAdmin: (state) => state.user?.role === 'admin',
        
        myFriends(state) {
            if (!state.user) return [];
            return state.users.filter(u => state.user.friends?.includes(u.id));
        },
        
        myRequests(state) {
            if (!state.user) return [];
            return state.users.filter(u => state.user.requests?.includes(u.id));
        },

        strangers(state) {
            if (!state.user) return [];
            return state.users.filter(u => 
                u.id !== state.user.id && 
                !state.user.friends?.includes(u.id) && 
                !state.user.requests?.includes(u.id) 
            );
        }
    },

    actions: {
        login(email, password) {
            const foundUser = this.users.find(u => u.email === email && u.password === password);
            if (foundUser) {
                if (!foundUser.friends) foundUser.friends = [];
                if (!foundUser.requests) foundUser.requests = [];
                
                this.user = foundUser;
                localStorage.setItem('user', JSON.stringify(foundUser));
                return true;
            }
            return false;
        },

        logout() {
            this.user = null;
            localStorage.removeItem('user');
            window.location.href = '/auth/login';
        },

        register(newUser) {
            if (this.users.some(u => u.email === newUser.email)) return false;
            
            const nextId = this.users.length > 0 ? Math.max(...this.users.map(u => u.id)) + 1 : 1;
            const userToAdd = {
                id: nextId,
                ...newUser,
                role: 'user',
                friends: [], 
                requests: [], 
                avatar: `https://ui-avatars.com/api/?name=${newUser.name}&background=random`
            };

            this.users.push(userToAdd);
            this.saveData();
            return true;
        },

        // Cập nhật thông tin cá nhân
        updateProfile(updatedData) {
            if (!this.user) return;
            // Cập nhật state hiện tại
            this.user = { ...this.user, ...updatedData };
            
            // Cập nhật vào danh sách tổng
            const index = this.users.findIndex(u => u.id === this.user.id);
            if (index !== -1) {
                this.users[index] = this.user;
            }
            this.saveData();
        },

        sendFriendRequest(targetUserId) {
            const targetUser = this.users.find(u => u.id === targetUserId);
            if (targetUser) {
                if (!targetUser.requests) targetUser.requests = [];
                if (!targetUser.requests.includes(this.user.id)) {
                    targetUser.requests.push(this.user.id);
                    this.saveData();
                }
            }
        },

        acceptFriendRequest(requesterId) {
            const me = this.users.find(u => u.id === this.user.id);
            if (!me.friends) me.friends = [];
            
            // Thêm vào list bạn của mình
            if (!me.friends.includes(requesterId)) {
                me.friends.push(requesterId);
            }
            
            // Xóa khỏi list lời mời
            me.requests = me.requests.filter(id => id !== requesterId);
            this.user = me; 

            // Thêm mình vào list bạn của người kia
            const requester = this.users.find(u => u.id === requesterId);
            if (requester) {
                if (!requester.friends) requester.friends = [];
                if (!requester.friends.includes(me.id)) {
                    requester.friends.push(me.id);
                }
            }

            this.saveData();
        },

        rejectFriendRequest(requesterId) {
            const me = this.users.find(u => u.id === this.user.id);
            if (me.requests) {
                me.requests = me.requests.filter(id => id !== requesterId);
            }
            this.user = me; 
            this.saveData(); 
        },

        // --- HÀM HỦY KẾT BẠN (QUAN TRỌNG CHO TRANG BẠN BÈ) ---
        unfriend(friendId) {
            // 1. Xóa người đó khỏi danh sách của mình
            const me = this.users.find(u => u.id === this.user.id);
            if (me.friends) {
                me.friends = me.friends.filter(id => id !== friendId);
            }
            this.user = me;

            // 2. Xóa mình khỏi danh sách của người đó
            const friend = this.users.find(u => u.id === friendId);
            if (friend && friend.friends) {
                friend.friends = friend.friends.filter(id => id !== me.id);
            }

            this.saveData();
        },

        saveData() {
            localStorage.setItem('users_data', JSON.stringify(this.users));
            if (this.user) {
                localStorage.setItem('user', JSON.stringify(this.user));
            }
        }
    }
})