<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const auth = useAuthStore();
const router = useRouter();

const handleLogin = () => {
    if (auth.login(email.value, password.value)) {
        router.push('/'); // Đăng nhập thành công -> Vào trang chủ
    } else {
        alert('Email hoặc mật khẩu không đúng!');
    }
}
</script>

<template>
    <div class="card shadow-lg border-0 p-3" style="width: 380px; border-radius: 8px;">
        <div class="card-body">
            <form @submit.prevent="handleLogin">
                <div class="mb-3">
                    <input v-model="email" type="email" class="form-control form-control-lg" placeholder="Email hoặc số điện thoại" required>
                </div>
                <div class="mb-3">
                    <input v-model="password" type="password" class="form-control form-control-lg" placeholder="Mật khẩu" required>
                </div>
                
                <button type="submit" class="btn btn-primary w-100 btn-lg fw-bold mb-3" style="background-color: #1877f2; border: none;">
                    Đăng nhập
                </button>
                
                <div class="text-center mb-3">
                    <a href="#" class="text-decoration-none small text-primary">Quên mật khẩu?</a>
                </div>
                
                <hr class="my-4">
                
                <div class="text-center">
                    <router-link to="/auth/register" class="btn btn-success btn-lg fw-bold px-4" style="background-color: #42b72a; border: none;">
                        Tạo tài khoản mới
                    </router-link>
                </div>
            </form>
        </div>
    </div>
    <div class="mt-3 text-center" style="width: 380px;">
        <p class="small"><strong>Tạo Trang</strong> dành cho người nổi tiếng, thương hiệu hoặc doanh nghiệp.</p>
    </div>
</template>

<style scoped>
.form-control:focus {
    box-shadow: 0 0 0 2px rgba(24, 119, 242, 0.2);
    border-color: #1877f2;
}
</style>