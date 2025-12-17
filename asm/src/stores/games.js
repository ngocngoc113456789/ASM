import { defineStore } from 'pinia'

export const useGameStore = defineStore('games', {
    state: () => ({
        activeGame: null, // Game đang chơi
        games: [
            {
                id: 1,
                name: '2048',
                image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/2048_logo.svg/1200px-2048_logo.svg.png',
                url: 'https://play2048.co/', // Link game gốc
                players: '20k người chơi'
            },
            {
                id: 2,
                name: 'Hextris (Xếp hình Lục giác)',
                image: 'https://hextris.io/images/icons/apple-touch-120.png',
                url: 'https://hextris.io/',
                players: '15k người chơi'
            },
            {
                id: 3,
                name: 'Chrome Dino (Khủng long mất mạng)',
                image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7_tQvCjvFzFpZzZZzQzQzQzQzQzQzQzQzQ&s',
                url: 'https://chromedino.com/',
                players: '50k người chơi'
            },
            {
                id: 4,
                name: 'Pacman',
                image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Pacman.svg/1200px-Pacman.svg.png',
                url: 'https://freepacman.org/',
                players: '30k người chơi'
            },
            {
                id: 5,
                name: 'Flappy Bird',
                image: 'https://upload.wikimedia.org/wikipedia/en/0/0a/Flappy_Bird_icon.png',
                url: 'https://flappybird.io/',
                players: '100k người chơi'
            }
        ]
    }),

    actions: {
        playGame(game) {
            this.activeGame = game;
        },
        closeGame() {
            this.activeGame = null;
        }
    }
})