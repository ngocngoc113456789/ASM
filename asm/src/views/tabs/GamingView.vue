<script setup>
import { useGameStore } from '../../stores/games';

const gameStore = useGameStore();
</script>

<template>
    <div class="container-fluid py-3 position-relative">
        
        <div class="d-flex justify-content-between align-items-center mb-4 px-3">
            <h3 class="fw-bold text-white mb-0">Chơi Game</h3>
            <div class="bg-secondary bg-opacity-25 p-2 rounded-circle">
                <i class="bi bi-controller text-white fs-4"></i>
            </div>
        </div>

        <div class="row g-3 px-2">
            <div v-for="game in gameStore.games" :key="game.id" class="col-6 col-md-4 col-lg-3">
                <div @click="gameStore.playGame(game)" class="card h-100 bg-dark text-white border-0 shadow-sm overflow-hidden game-card">
                    <div style="height: 180px; overflow: hidden;" class="position-relative">
                        <img :src="game.image" class="w-100 h-100" style="object-fit: cover; transition: 0.3s;">
                        <div class="play-overlay d-flex justify-content-center align-items-center">
                            <i class="bi bi-play-circle-fill text-white display-4"></i>
                        </div>
                    </div>
                    
                    <div class="card-body p-3">
                        <h6 class="fw-bold mb-1 text-truncate">{{ game.name }}</h6>
                        <small class="text-white-50"><i class="bi bi-people-fill"></i> {{ game.players }}</small>
                    </div>
                    
                    <div class="card-footer border-0 bg-transparent pt-0">
                        <button class="btn btn-primary w-100 btn-sm fw-bold">Chơi ngay</button>
                    </div>
                </div>
            </div>
        </div>

        <div v-if="gameStore.activeGame" class="game-overlay d-flex flex-column">
            <div class="d-flex justify-content-between align-items-center p-3 bg-dark border-bottom border-secondary">
                <div class="d-flex align-items-center gap-3">
                    <button @click="gameStore.closeGame()" class="btn btn-secondary btn-sm rounded-circle">
                        <i class="bi bi-arrow-left"></i>
                    </button>
                    <div>
                        <h5 class="text-white mb-0 fw-bold">{{ gameStore.activeGame.name }}</h5>
                        <small class="text-success">Đang chơi</small>
                    </div>
                </div>
                <button @click="gameStore.closeGame()" class="btn btn-danger btn-sm fw-bold">Thoát Game</button>
            </div>

            <div class="flex-grow-1 bg-black d-flex justify-content-center align-items-center">
                <iframe :src="gameStore.activeGame.url" 
                        class="w-100 h-100 border-0" 
                        allowfullscreen>
                </iframe>
            </div>
        </div>

    </div>
</template>

<style scoped>
/* Hiệu ứng hover cho thẻ game */
.game-card { cursor: pointer; transition: transform 0.2s; }
.game-card:hover { transform: translateY(-5px); }
.game-card:hover img { opacity: 0.6; }

/* Nút Play hiện lên khi hover */
.play-overlay {
    position: absolute; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.3); opacity: 0; transition: 0.3s;
}
.game-card:hover .play-overlay { opacity: 1; }

/* Màn hình chơi game che toàn bộ web */
.game-overlay {
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    background-color: #18191a; z-index: 5000; /* Z-index cao để đè lên tất cả */
}
</style>