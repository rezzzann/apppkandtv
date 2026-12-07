
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

const defaultLevels = [
    { smallBlind: 50, bigBlind: 100, duration: 600 },
    { smallBlind: 50, bigBlind: 150, duration: 600 },
    { smallBlind: 100, bigBlind: 200, duration: 600 },
    { smallBlind: 100, bigBlind: 300, duration: 600 },
    { type: 'break', duration: 600 },
    { smallBlind: 200, bigBlind: 400, duration: 600 },
    { smallBlind: 200, bigBlind: 500, duration: 600 },
    { smallBlind: 300, bigBlind: 600, duration: 600 },
    { smallBlind: 300, bigBlind: 800, duration: 600 },
    { type: 'break', duration: 600 },
    { smallBlind: 500, bigBlind: 1000, duration: 600 },
    { smallBlind: 1000, bigBlind: 2000, duration: 600 },
    { smallBlind: 2000, bigBlind: 4000, duration: 600 },
    { smallBlind: 4000, bigBlind: 8000, duration: 600 },
    { type: 'break', duration: 600 },
    { smallBlind: 6000, bigBlind: 12000, duration: 600 },
    { smallBlind: 8000, bigBlind: 16000, duration: 600 },
    { smallBlind: 10000, bigBlind: 20000, duration: 600 }
];

app.use(express.static(path.join(__dirname, 'public')));

// Страницы устройств
app.get('/', (req, res) => {
    res.redirect('/display');
});

app.get('/display', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'display.html'));
});

app.get('/remote', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'remote.html'));
});

// Начальное состояние турнира
let tournamentState = {
    tournamentName: 'Pokereza Tournament',
    players: [],
    levels: defaultLevels,
    currentLevel: 0,
    timer: 600,
    timerRunning: false,
    achievements: []
};

// Подключение устройств
io.on('connection', (socket) => {
    console.log('Устройство подключилось:', socket.id);

    // Отправляем новому устройству актуальное состояние
    socket.emit('state-update', tournamentState);

    // Получаем изменения от организатора
    socket.on('state-update', (newState) => {
        if (!newState || typeof newState !== 'object') return;

        tournamentState = {
            ...tournamentState,
            ...newState
        };

        // Рассылаем состояние всем устройствам
        socket.broadcast.emit('state-update', tournamentState);
    });

    socket.on('disconnect', () => {
        console.log('Устройство отключилось:', socket.id);
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('POKERESA TOURNAMENT запущен!');
    console.log(`Табло: http://localhost:${PORT}/display`);
    console.log(`Управление: http://localhost:${PORT}/remote`);
    console.log('');
});
