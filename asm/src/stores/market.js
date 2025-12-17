import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

// Dữ liệu mẫu mặc định (nếu chưa có gì trong kho)
const defaultProducts = [
    {
        id: 1,
        userId: 1, // ID của Admin Vip
        title: 'Áo thun Local Brand Form rộng',
        price: '150.000đ',
        location: 'Hà Nội',
        image: 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lm4u0u5y1u5y93'
    },
    {
        id: 2,
        userId: 2, // ID của Nguyễn Văn A
        title: 'Tai nghe Bluetooth không dây',
        price: '300.000đ',
        location: 'TP.HCM',
        image: 'https://down-vn.img.susercontent.com/file/vn-11134207-7qukw-ljz7x9j2j2j209'
    }
];

export const useMarketStore = defineStore('market', {
    state: () => ({
        // 1. Ưu tiên lấy từ LocalStorage, nếu không có thì lấy dữ liệu mẫu
        products: JSON.parse(localStorage.getItem('market_products')) || defaultProducts
    }),

    actions: {
        addProduct(product) {
            const auth = useAuthStore();
            
            // 2. Thêm sản phẩm vào đầu danh sách
            this.products.unshift({
                id: Date.now(),
                userId: auth.user.id, // Lưu ID người đăng để biết ai bán
                ...product
            });

            // 3. LƯU NGAY VÀO LOCALSTORAGE (Quan trọng!)
            this.saveData();
        },

        saveData() {
            localStorage.setItem('market_products', JSON.stringify(this.products));
        }
    }
})