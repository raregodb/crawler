function read() {
    const username = localStorage.getItem("username") || "Гость"; // Устанавливаем значение или "Гость"
    const welcomeMessage = document.getElementById("welcomeMessage");
    welcomeMessage.innerHTML = `<h1>Удачной игры, ${username}!<h1>`; // Устанавливаем текст приветствия
}

function displayLeaderboard() {
    const scores = JSON.parse(localStorage.getItem("scores")) || [];
    const scoreTable = document.getElementById('scoreTable');
    scoreTable.innerHTML = '<h3>TOP 10</h3>'; // Очищаем таблицу и добавляем заголовок

    // Добавляем рекордсменов
    scores.forEach((entry, index) => {
        const scoreEntry = document.createElement('div');
        scoreEntry.textContent = `${index + 1}. ${entry.username}: ${entry.score}`;
        scoreTable.appendChild(scoreEntry);
    });
}

function clearScoreTable() {
    const scoreTable = document.querySelector('.scoreTable');
    scoreTable.innerHTML = '<h3>TOP 10</h3>'; // Очищаем таблицу и добавляем заголовок
    localStorage.removeItem("scores");
}
