<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useRouter } from 'vue-router';

const form = ref({ name: '', email: '', password: '', confirmPassword: '' });
const auth = useAuthStore();
const router = useRouter();

const handleRegister = () => {
    if (form.value.password !== form.value.confirmPassword) return alert("Mật khẩu không khớp!");
    
    if (auth.register(form.value)) {
        alert("Đăng ký thành công! Vui lòng đăng nhập.");
        router.push('/auth/login');
    } else {
        alert("Email đã tồn tại!");
    }
}
</script>

<template>
    <div class="card shadow-lg border-0 p-3" style="width: 400px; border-radius: 8px;">
        <div class="card-body">
            <h2 class="fw-bold mb-0">Đăng ký</h2>
            <p class="text-muted mb-3">Nhanh chóng và dễ dàng.</p>
            <hr>
            
            <form @submit.prevent="handleRegister">
                <div class="mb-3">
                    <input v-model="form.name" class="form-control bg-light" placeholder="Họ tên" required>
                </div>
                <div class="mb-3">
                    <input v-model="form.email" type="email" class="form-control bg-light" placeholder="Số di động hoặc email" required>
                </div>
                <div class="mb-3">
                    <input v-model="form.password" type="password" class="form-control bg-light" placeholder="Mật khẩu mới" required>
                </div>
                <div class="mb-3">
                    <input v-model="form.confirmPassword" type="password" class="form-control bg-light" placeholder="Nhập lại mật khẩu" required>
                </div>
                
                <p class="small text-muted" style="font-size: 11px;">
                    Những người dùng dịch vụ của chúng tôi có thể đã tải thông tin liên hệ của bạn lên Facebook.
                </p>

                <div class="text-center mt-4">
                    <button type="submit" class="btn btn-success w-75 fw-bold" style="background-color: #00a400; border: none; padding: 8px 0;">
                        Đăng ký
                    </button>
                </div>
                
                <div class="text-center mt-3">
                    <router-link to="/auth/login" class="text-decoration-none text-primary">Bạn đã có tài khoản ư?</router-link>
                </div>
            </form>
        </div>
    </div>
</template>