import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useStoryStore = defineStore('stories', {
    state: () => ({
        stories: JSON.parse(localStorage.getItem('stories')) || [
            // Dữ liệu mẫu có nhạc
            { 
                id: 1, userId: 2, 
                image: 'https://picsum.photos/400/800?random=1', 
                music: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Link nhạc mẫu
                timestamp: Date.now(), viewed: false 
            },
            { 
                id: 2, userId: 3, 
                image: 'https://picsum.photos/400/800?random=2', 
                music: null, // Tin này không có nhạc
                timestamp: Date.now(), viewed: false 
            },
        ]
    }),
    
    getters: {
        feedStories(state) {
            const auth = useAuthStore();
            return state.stories.map(story => {
                const user = auth.users.find(u => u.id === story.userId);
                return {
                    ...story,
                    userName: user ? user.name : 'Người dùng',
                    userAvatar: user ? user.avatar : ''
                };
            }).reverse();
        }
    },

    actions: {
        // Thêm tham số music vào hàm này
        addStory(image, music) {
            const auth = useAuthStore();
            const newStory = {
                id: Date.now(),
                userId: auth.user.id,
                image: image,
                music: music || null, // Lưu link nhạc (nếu có)
                timestamp: Date.now(),
                viewed: false
            };
            this.stories.push(newStory);
            this.saveData();
        },

        saveData() {
            localStorage.setItem('stories', JSON.stringify(this.stories));
        }
    }
})