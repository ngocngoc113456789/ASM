import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const usePostStore = defineStore('posts', {
    state: () => ({
        posts: JSON.parse(localStorage.getItem('posts')) || [
            {
                id: 1,
                authorId: 1,
                content: 'Chào cả nhà! Dự án VueJS này xịn quá 🚀',
                image: '',
                video: '',
                likes: [],
                comments: [],
                createdAt: '2 giờ trước',
                groupId: null // null = Bài viết cá nhân, có số = Bài viết nhóm
            }
        ]
    }),

    actions: {
        // Thêm tham số groupId (mặc định là null nếu không truyền)
        addPost(content, image = '', video = '', groupId = null) {
            const auth = useAuthStore();
            const newPost = {
                id: Date.now(),
                authorId: auth.user.id,
                content,
                image,
                video,
                likes: [],
                comments: [],
                createdAt: 'Vừa xong',
                groupId: groupId // Lưu ID nhóm
            };
            this.posts.unshift(newPost);
            this.saveData();
        },

        toggleLike(postId, userId) {
            const post = this.posts.find(p => p.id === postId);
            if (post) {
                if (post.likes.includes(userId)) {
                    post.likes = post.likes.filter(id => id !== userId);
                } else {
                    post.likes.push(userId);
                }
                this.saveData();
            }
        },

        addComment(postId, comment) {
            const post = this.posts.find(p => p.id === postId);
            if (post) {
                post.comments.push(comment);
                this.saveData();
            }
        },

        saveData() {
            localStorage.setItem('posts', JSON.stringify(this.posts));
        }
    }
})