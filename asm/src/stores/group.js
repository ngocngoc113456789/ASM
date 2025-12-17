import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useGroupStore = defineStore('group', {
    state: () => ({
        groups: JSON.parse(localStorage.getItem('groups_data')) || [
            {
                id: 1,
                name: 'Cộng đồng VueJS Việt Nam',
                desc: 'Nơi trao đổi kiến thức về VueJS',
                image: 'https://vuejs.org/images/logo.png',
                members: [1, 2] // ID của các thành viên
            },
            {
                id: 2,
                name: 'Hội Lập Trình Viên',
                desc: 'Chém gió, hỏi đáp về coding',
                image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
                members: [2, 3]
            },
            {
                id: 3,
                name: 'Góc Review Công Nghệ',
                desc: 'Review đồ công nghệ mới nhất',
                image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c',
                members: [3]
            }
        ]
    }),

    getters: {
        // Nhóm mình ĐÃ tham gia
        myGroups: (state) => {
            const auth = useAuthStore();
            if (!auth.user) return [];
            return state.groups.filter(g => g.members.includes(auth.user.id));
        },
        // Nhóm mình CHƯA tham gia (để gợi ý)
        suggestedGroups: (state) => {
            const auth = useAuthStore();
            if (!auth.user) return [];
            return state.groups.filter(g => !g.members.includes(auth.user.id));
        }
    },

    actions: {
        createGroup(newGroup) {
            const auth = useAuthStore();
            this.groups.unshift({
                id: Date.now(),
                ...newGroup,
                members: [auth.user.id] // Người tạo tự động là thành viên
            });
            this.saveData();
        },

        joinGroup(groupId) {
            const auth = useAuthStore();
            const group = this.groups.find(g => g.id === groupId);
            if (group && !group.members.includes(auth.user.id)) {
                group.members.push(auth.user.id);
                this.saveData();
            }
        },

        leaveGroup(groupId) {
            const auth = useAuthStore();
            const group = this.groups.find(g => g.id === groupId);
            if (group) {
                group.members = group.members.filter(id => id !== auth.user.id);
                this.saveData();
            }
        },

        saveData() {
            localStorage.setItem('groups_data', JSON.stringify(this.groups));
        }
    }
})