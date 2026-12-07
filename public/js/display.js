
const socket = io();

let tournamentState = {
    tournamentName: 'Pokereza Tournament',
    players: [],
    levels: [],
    currentLevel: 0,
    timer: 600,
    timerRunning: false,
    achievements: []
};

const elements = {
    tournamentName: document.getElementById('tournamentName'),
    levelNumber: document.getElementById('levelNumber'),
    timer: document.getElementById('timer'),
    smallBlind: document.getElementById('smallBlind'),
    bigBlind: document.getElementById('bigBlind'),
    nextBlinds: document.getElementById('nextBlinds'),
    breakInfo: document.getElementById('breakInfo'),
    playersList: document.getElementById('playersList'),
    achievementsList: document.getElementById('achievementsList')
};

function formatTime(seconds) {
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function renderPlayers() {
    const players = tournamentState.players || [];

    elements.playersList.innerHTML = '';

    if (!players.length) {
        elements.playersList.textContent = 'Ожидание участников...';
        return;
    }

    players.forEach(player => {
        const name = typeof player === 'string' ? player : player.name;
        const eliminated = typeof player === 'object' && player.eliminated;

        const item = document.createElement('div');
        item.className = eliminated ? 'player eliminated' : 'player';
        item.textContent = name || 'Без имени';

        elements.playersList.appendChild(item);
    });
}

function renderAchievements() {
    const achievements = tournamentState.achievements || [];

    elements.achievementsList.innerHTML = '';

    achievements.forEach(achievement => {
        const item = document.createElement('div');
        item.className = 'player';
        item.textContent = achievement.name || achievement.title || 'Достижение';

        elements.achievementsList.appendChild(item);
    });
}

function renderDisplay() {
    const state = tournamentState;
    const levels = state.levels || [];
    const currentIndex = state.currentLevel || 0;
    const current = levels[currentIndex];
    const next = levels[currentIndex + 1];

    elements.tournamentName.textContent =
        state.tournamentName || 'Pokereza Tournament';

    elements.timer.textContent = formatTime(state.timer);

    if (current) {
        const isBreak = current.type === 'break';

        elements.levelNumber.textContent = isBreak
            ? 'Перерыв'
            : `Уровень ${currentIndex + 1}`;

        elements.smallBlind.textContent = isBreak ? '—' : current.smallBlind;
        elements.bigBlind.textContent = isBreak ? '—' : current.bigBlind;

        elements.breakInfo.textContent = isBreak ? 'ПЕРЕРЫВ' : '';
    }

    elements.nextBlinds.textContent = next
        ? next.type === 'break'
            ? 'Перерыв'
            : `${next.smallBlind} / ${next.bigBlind}`
        : 'Последний уровень';

    renderPlayers();
    renderAchievements();
}

socket.on('state-update', newState => {
    tournamentState = {
        ...tournamentState,
        ...newState
    };

    renderDisplay();
});

document.getElementById('fullscreenBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
});

renderDisplay();
