import { defineStore } from 'pinia'
import db from '../data/db.json'

export const useUserStore = defineStore('users', {
  state: () => ({
    // Lấy danh sách user từ localStorage hoặc dùng dữ liệu mẫu
    users: JSON.parse(localStorage.getItem('users_data')) || db.users
  }),
  actions: {
    // Hàm xóa user dành cho Admin
    deleteUser(id) {
      this.users = this.users.filter(u => u.id !== id);
      this.saveToLocal();
    },
    saveToLocal() {
      localStorage.setItem('users_data', JSON.stringify(this.users));
    },
    getUserById(id) {
      return this.users.find(u => u.id === id);
    }
  }
})