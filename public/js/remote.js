
const socket = io();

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

let state = {
    tournamentName: 'Pokereza Tournament',
    players: [],
    levels: defaultLevels,
    currentLevel: 0,
    timer: 600,
    timerRunning: false,
    achievements: []
};

let timerInterval = null;

const $ = id => document.getElementById(id);

function formatTime(seconds) {
    const safe = Math.max(0, seconds);
    const minutes = Math.floor(safe / 60);
    const remaining = safe % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

function sendState() {
    socket.emit('state-update', state);
}

function render() {
    $('tournamentNameInput').value = state.tournamentName || '';

    $('remoteTimer').textContent = formatTime(state.timer);

    $('remotePlayersList').innerHTML = '';
    state.players.forEach((player, index) => {
        const row = document.createElement('div');
        row.className = 'remote-row';

        const name = document.createElement('span');
        name.textContent = player.name;

        const status = document.createElement('button');
        status.textContent = player.eliminated ? 'Вернуть' : 'Выбыл';
        status.onclick = () => {
            state.players[index].eliminated = !state.players[index].eliminated;
            sendState();
            render();
        };

        const remove = document.createElement('button');
        remove.textContent = 'Удалить';
        remove.onclick = () => {
            state.players.splice(index, 1);
            sendState();
            render();
        };

        row.append(name, status, remove);
        $('remotePlayersList').appendChild(row);
    });

    $('levelsEditor').innerHTML = '';

    state.levels.forEach((level, index) => {
        const row = document.createElement('div');
        row.className = 'remote-row';

        const label = document.createElement('span');
        label.textContent = level.type === 'break'
            ? `Перерыв ${index + 1}`
            : `Уровень ${index + 1}`;

        const blinds = document.createElement('span');
        blinds.textContent = level.type === 'break'
            ? '10 минут'
            : `${level.smallBlind} / ${level.bigBlind}`;

        row.append(label, blinds);
        $('levelsEditor').appendChild(row);
    });

    $('remoteAchievementsList').innerHTML = '';

    state.achievements.forEach((achievement, index) => {
        const row = document.createElement('div');
        row.className = 'remote-row';

        const name = document.createElement('span');
        name.textContent = achievement.name;

        const remove = document.createElement('button');
        remove.textContent = 'Удалить';
        remove.onclick = () => {
            state.achievements.splice(index, 1);
            sendState();
            render();
        };

        row.append(name, remove);
        $('remoteAchievementsList').appendChild(row);
    });
}

function updateTimer() {
    clearInterval(timerInterval);

    if (!state.timerRunning) return;

    timerInterval = setInterval(() => {
        if (state.timer > 0) {
            state.timer--;
            $('remoteTimer').textContent = formatTime(state.timer);
            sendState();
        } else {
            state.timerRunning = false;
            clearInterval(timerInterval);
            sendState();
        }
    }, 1000);
}

socket.on('connect', () => {
    $('connectionStatus').textContent = 'Подключено';
    $('connectionStatus').style.color = '#1c8b54';
});

socket.on('disconnect', () => {
    $('connectionStatus').textContent = 'Нет соединения';
    $('connectionStatus').style.color = '#d66';
});

socket.on('state-update', newState => {
    state = { ...state, ...newState };
    render();
    updateTimer();
});

$('saveNameBtn').onclick = () => {
    state.tournamentName = $('tournamentNameInput').value.trim() || 'Pokereza Tournament';
    sendState();
    render();
};

$('addPlayerBtn').onclick = () => {
    const name = $('playerNameInput').value.trim();
    if (!name) return;

    state.players.push({ name, eliminated: false });
    $('playerNameInput').value = '';
    sendState();
    render();
};

$('addAchievementBtn').onclick = () => {
    const name = $('achievementNameInput').value.trim();
    if (!name) return;

    state.achievements.push({ name });
    $('achievementNameInput').value = '';
    sendState();
    render();
};

$('startBtn').onclick = () => {
    state.timerRunning = true;
    sendState();
    updateTimer();
};

$('pauseBtn').onclick = () => {
    state.timerRunning = false;
    clearInterval(timerInterval);
    sendState();
};

$('resetBtn').onclick = () => {
    state.timerRunning = false;
    clearInterval(timerInterval);
    state.timer = state.levels[state.currentLevel]?.duration || 600;
    sendState();
    render();
};

$('nextLevelBtn').onclick = () => {
    if (state.currentLevel < state.levels.length - 1) {
        state.currentLevel++;
        state.timerRunning = false;
        state.timer = state.levels[state.currentLevel].duration || 600;
        sendState();
        updateTimer();
        render();
    }
};

$('prevLevelBtn').onclick = () => {
    if (state.currentLevel > 0) {
        state.currentLevel--;
        state.timerRunning = false;
        state.timer = state.levels[state.currentLevel].duration || 600;
        sendState();
        updateTimer();
        render();
    }
};

render();
