<script setup>
import { ref } from 'vue';
import { useMarketStore } from '../../stores/market';
import { useAuthStore } from '../../stores/auth';
import { useMessageStore } from '../../stores/messages'; 

const marketStore = useMarketStore();
const auth = useAuthStore();
const msgStore = useMessageStore();

const showSellModal = ref(false);
const newItem = ref({ title: '', price: '', location: '', image: '' });

// Hàm định dạng tiền tệ
const formatCurrency = (value) => {
    if (!value) return 'Liên hệ';
    const number = Number(value.toString().replace(/[^0-9]/g, ""));
    return number.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
};

// Hàm lấy tên người bán dựa vào ID
const getSellerName = (userId) => {
    const user = auth.users.find(u => u.id === userId);
    return user ? user.name : 'Người dùng ẩn danh';
};

// --- HÀM LIÊN HỆ NGƯỜI BÁN ---
const contactSeller = (product) => {
    if (product.userId === auth.user.id) {
        return alert("Đây là sản phẩm của bạn!");
    }
    const message = `Chào bạn, tôi quan tâm đến sản phẩm "${product.title}" giá ${formatCurrency(product.price)}.`;
    
    msgStore.sendMessage(auth.user.id, product.userId, message);
    msgStore.openChat(product.userId);
};

const handleSell = () => {
    if (!newItem.value.title || !newItem.value.price || !newItem.value.image) {
        return alert("Vui lòng nhập đủ thông tin!");
    }
    marketStore.addProduct(newItem.value);
    alert("Đăng bán thành công! Mọi người đã có thể thấy sản phẩm của bạn.");
    showSellModal.value = false;
    newItem.value = { title: '', price: '', location: '', image: '' };
};

const handleImageError = (e) => { e.target.src = 'https://via.placeholder.com/300x300?text=No+Image'; };
</script>

<template>
    <div class="container-fluid py-3">
        <div class="d-flex justify-content-between align-items-center mb-4 px-3">
            <h3 class="fw-bold text-white mb-0">Marketplace</h3>
            <button @click="showSellModal = true" class="btn btn-secondary bg-secondary bg-opacity-25 border-0 fw-bold px-3">
                <i class="bi bi-pencil-square me-2"></i> Bán hàng
            </button>
        </div>

        <div class="row g-3 px-2">
            <div v-for="item in marketStore.products" :key="item.id" class="col-6 col-md-4 col-lg-3">
                <div class="card h-100 bg-dark text-white border-0 shadow-sm overflow-hidden product-card">
                    <div style="height: 200px; overflow: hidden; position: relative;">
                        <img :src="item.image" @error="handleImageError" class="w-100 h-100" style="object-fit: cover; transition: 0.3s;">
                        <span class="position-absolute top-0 start-0 m-2 badge bg-dark bg-opacity-75">
                            <i class="bi bi-person-fill"></i> {{ getSellerName(item.userId) }}
                        </span>
                    </div>
                    
                    <div class="card-body p-3">
                        <h5 class="fw-bold mb-1 text-primary">{{ formatCurrency(item.price) }}</h5>
                        <p class="card-text text-truncate mb-1 fw-bold" :title="item.title">{{ item.title }}</p>
                        <small class="text-white-50 d-block mb-2"><i class="bi bi-geo-alt-fill"></i> {{ item.location || 'Toàn quốc' }}</small>
                    </div>
                    
                    <div class="card-footer border-0 bg-transparent pt-0">
                        <button @click="contactSeller(item)" class="btn btn-primary w-100 btn-sm fw-bold bg-secondary bg-opacity-25 border-0 text-primary hover-btn">
                            Nhắn tin
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="showSellModal" class="overlay-backdrop d-flex justify-content-center align-items-center">
            <div class="card p-4 shadow-lg border-0" style="width: 500px; background-color: var(--fb-card); color: white;">
                <div class="d-flex justify-content-between mb-3">
                    <h5 class="fw-bold">Tạo bài niêm yết mới</h5>
                    <button @click="showSellModal = false" class="btn-close btn-close-white"></button>
                </div>
                <div class="mb-3">
                    <label class="form-label">Tiêu đề</label>
                    <input v-model="newItem.title" class="form-control bg-dark text-white border-secondary" placeholder="Bạn đang bán gì?">
                </div>
                <div class="row">
                    <div class="col-6 mb-3">
                        <label class="form-label">Giá (VNĐ)</label>
                        <input type="number" v-model="newItem.price" class="form-control bg-dark text-white border-secondary" placeholder="Nhập số tiền...">
                    </div>
                    <div class="col-6 mb-3">
                        <label class="form-label">Vị trí</label>
                        <input v-model="newItem.location" class="form-control bg-dark text-white border-secondary" placeholder="Hà Nội, TP.HCM...">
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label">Link Ảnh sản phẩm</label>
                    <input v-model="newItem.image" class="form-control bg-dark text-white border-secondary" placeholder="Dán link ảnh...">
                </div>
                <div v-if="newItem.image" class="mb-3 text-center">
                    <img :src="newItem.image" class="rounded border border-secondary" style="max-height: 150px;">
                </div>
                <button @click="handleSell" class="btn btn-primary w-100 fw-bold py-2">Đăng bán</button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.overlay-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background-color: rgba(0, 0, 0, 0.8); z-index: 2000; }
.product-card:hover img { transform: scale(1.05); }
.hover-btn:hover { background-color: rgba(45, 136, 255, 0.2) !important; }
</style>