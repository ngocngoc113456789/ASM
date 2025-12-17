import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  linkActiveClass: 'active',
  routes: [
    {
      path: '/',
      component: () => import('../layouts/DefaultLayout.vue'),
      // Bắt buộc đăng nhập mới được vào các trang con bên trong
      meta: { requiresAuth: true }, 
      children: [
        { path: '', name: 'home', component: () => import('../views/HomeView.vue') },
        { path: 'watch', name: 'watch', component: () => import('../views/tabs/WatchView.vue') },
        { path: 'marketplace', name: 'marketplace', component: () => import('../views/tabs/MarketplaceView.vue') },
        { path: 'groups', name: 'groups', component: () => import('../views/tabs/GroupsView.vue') },
        { path: 'gaming', name: 'gaming', component: () => import('../views/tabs/GamingView.vue') },
        
        // Trang danh sách bạn bè
        { path: 'friends', name: 'friends', component: () => import('../views/friends/FriendsView.vue') },

        { path: 'post/:id', name: 'post-detail', component: () => import('../views/PostDetailView.vue') },
        
        // --- ĐÃ SỬA: Thêm /:id để xem profile của bất kỳ ai ---
        { path: 'profile/:id', name: 'profile', component: () => import('../views/user/ProfileView.vue') },
        
        { path: 'my-posts', name: 'my-posts', component: () => import('../views/user/MyPosts.vue') }
      ]
    },
    {
      path: '/auth',
      component: () => import('../layouts/AuthLayout.vue'),
      // Trang Auth thì KHÔNG cần đăng nhập
      children: [
        { path: 'login', name: 'login', component: () => import('../views/auth/LoginView.vue') },
        { path: 'register', name: 'register', component: () => import('../views/auth/RegisterView.vue') }
      ]
    },
    {
      path: '/admin',
      component: () => import('../layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, adminOnly: true },
      children: [
        { path: '', name: 'admin-dashboard', component: () => import('../views/admin/Dashboard.vue') },
        { path: 'users', name: 'manage-users', component: () => import('../views/admin/ManageUsers.vue') },
        { path: 'posts', name: 'manage-posts', component: () => import('../views/admin/ManagePosts.vue') }
      ]
    },
    { path: '/:pathMatch(.*)*', component: () => import('../views/NotFound.vue') }
  ]
})

// Logic kiểm tra: Nếu chưa đăng nhập mà cố vào trang cần Auth -> Đá về Login
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return next('/auth/login')
  }
  
  if (to.meta.adminOnly && !auth.isAdmin) {
      return next('/')
  }
  
  next()
})

export default router