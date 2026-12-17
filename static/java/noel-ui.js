function createGuirlande(position) {
    const guirlande = document.createElement('div');
    guirlande.classList.add('guirlande');
    guirlande.classList.add(position === 'top' ? 'guirlande-top' : 'guirlande-bottom');
    
    for (let i = 0; i < 20; i++) {
        const bulbe = document.createElement('div');
        bulbe.classList.add('bulbe');
        guirlande.appendChild(bulbe);
    }
    
    document.body.appendChild(guirlande);
}

window.addEventListener('DOMContentLoaded', () => {
    createGuirlande('top');
    createGuirlande('bottom');
    const sharedStyle = document.createElement('style');
    sharedStyle.textContent = `
        .phone-card .solo-ranking-podium { perspective: 1200px; }
        .phone-card .solo-ranking-podium-col { transform-style: preserve-3d; }
        .phone-card .solo-ranking-pillar { transform: translateZ(12px); box-shadow: inset 0 10px 18px rgba(255,255,255,.16), 0 18px 24px rgba(0,0,0,.4); }
    `;
    document.head.appendChild(sharedStyle);
    const gameTarget = document.querySelector('.phone-card, #tvStage, .login-container');
    if (gameTarget && document.querySelector('#gameStage, #tvStage, .login-container')) {
        import('./game-world-3d.js')
            .then(({ mountGameWorld3D }) => mountGameWorld3D(gameTarget))
            .catch(error => console.error('La scène 3D des jeux ne peut pas être chargée :', error));
        return;
    }

    const isCalendarPage = Boolean(document.querySelector('#calendarGrid'));
    const isRankingPage = Boolean(document.querySelector('#podiumStage, #podiumContainer, #rankList, .board-card'));
    if (!isCalendarPage && !isRankingPage) return;

    if (isCalendarPage) document.documentElement.classList.add('three-d-calendar-page');
    if (isRankingPage) document.documentElement.classList.add('three-d-ranking-page');
    const style = document.createElement('style');
    style.textContent = `
        .three-d-calendar-page #calendarGrid { perspective: 1200px; }
        .three-d-calendar-page .day-card { transform-style: preserve-3d; backface-visibility: hidden; }
        .three-d-calendar-page .day-card:not(.locked):hover { transform: perspective(900px) translateY(-4px) rotateX(7deg) rotateY(-5deg) scale(1.03); }
        .three-d-calendar-page .day-card:not(.locked):active { transform: perspective(900px) translateY(1px) rotateX(-4deg) scale(.98); }
        .three-d-calendar-page .game-modal-card { perspective: 1400px; transform-style: preserve-3d; }
        .three-d-calendar-page .game-modal-header { transform: translateZ(8px); }
        .three-d-ranking-page #podiumStage, .three-d-ranking-page #podiumContainer { perspective: 1200px; }
        .three-d-ranking-page .podium-col, .three-d-ranking-page .podium-item, .three-d-ranking-page .solo-ranking-podium-col { transform-style: preserve-3d; }
        .three-d-ranking-page .podium-pillar, .three-d-ranking-page .podium-bar, .three-d-ranking-page .solo-ranking-pillar { box-shadow: inset 0 10px 18px rgba(255,255,255,.16), 0 18px 24px rgba(0,0,0,.4); transform: translateZ(12px); }
        .three-d-ranking-page .rank-row { transform-style: preserve-3d; }
    `;
    document.head.appendChild(style);
    import('./game-world-3d.js')
        .then(({ mountGameWorld3D }) => mountGameWorld3D(document.body, { fixedBackground: true }))
        .catch(error => console.error('La scène 3D du calendrier/classement ne peut pas être chargée :', error));
});
