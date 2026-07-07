document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('grid');
    const safeCountSpan = document.getElementById('safe-count');
    const resetBtn = document.getElementById('reset-btn');
    const bombCountInput = document.getElementById('bomb-count');
    const bombDisplay = document.getElementById('bomb-display');
    const bombSelectedDisplay = document.getElementById('bomb-selected-display');
    const totalSafeDisplay = document.getElementById('total-safe-display');

    const TOTAL_CARDS = 20;
    let TOTAL_BOMBS = parseInt(bombCountInput.value, 10);
    const SAFE_EMOJIS = ['💎', '🌟', '💰', '🏆', '🍉', '🍕', '🚀', '🎁', '🦄', '🍀'];

    let cards = [];
    let safeRevealed = 0;
    let gameOver = false;

    // Web Audio API context for sounds
    let audioCtx = null;
    
    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    function playSafeSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.3);
        } catch(e) {}
    }

    function playBombSound() {
        try {
            initAudio();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            // harsh distorted explosion-like sound
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, audioCtx.currentTime + 1);
            gain.gain.setValueAtTime(1, audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 1);
        } catch(e) {}
    }

    // Initialize Game
    function initGame() {
        TOTAL_BOMBS = parseInt(bombCountInput.value, 10);
        bombDisplay.textContent = TOTAL_BOMBS;
        bombSelectedDisplay.textContent = TOTAL_BOMBS;
        totalSafeDisplay.textContent = TOTAL_CARDS - TOTAL_BOMBS;

        // Reset state
        grid.innerHTML = '';
        safeRevealed = 0;
        gameOver = false;
        safeCountSpan.textContent = safeRevealed;
        
        // Remove disco mode if leftover
        document.body.classList.remove('disco-mode');

        // Create cards array (5 bombs, 15 safes)
        cards = [];
        for (let i = 0; i < TOTAL_BOMBS; i++) {
            cards.push({ type: 'bomb', content: '💣' });
        }
        for (let i = 0; i < TOTAL_CARDS - TOTAL_BOMBS; i++) {
            // Pick a random safe emoji
            const randomEmoji = SAFE_EMOJIS[Math.floor(Math.random() * SAFE_EMOJIS.length)];
            cards.push({ type: 'safe', content: randomEmoji });
        }

        // Shuffle cards (Fisher-Yates)
        for (let i = cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cards[i], cards[j]] = [cards[j], cards[i]];
        }

        // Render cards
        cards.forEach((card, index) => {
            const col = document.createElement('div');
            col.className = 'col';

            const cardElement = document.createElement('div');
            cardElement.className = 'game-card';
            cardElement.dataset.index = index;
            // hidden state icon (optional) or empty
            cardElement.textContent = '❓';

            cardElement.addEventListener('click', () => handleCardClick(cardElement, card));

            col.appendChild(cardElement);
            grid.appendChild(col);
        });
    }

    // Handle Card Click
    function handleCardClick(cardElement, cardData) {
        if (gameOver || cardElement.classList.contains('revealed')) return;

        cardElement.classList.add('revealed');
        cardElement.textContent = cardData.content;

        if (cardData.type === 'bomb') {
            cardElement.classList.add('bomb');
            playBombSound();
            triggerLoss();
        } else {
            cardElement.classList.add('safe');
            playSafeSound();
            safeRevealed++;
            safeCountSpan.textContent = safeRevealed;

            if (safeRevealed === TOTAL_CARDS - TOTAL_BOMBS) {
                triggerWin();
            }
        }
    }

    // Loss Condition
    function triggerLoss() {
        gameOver = true;
        // Reveal all bombs (optional, but nice)
        const allCards = document.querySelectorAll('.game-card');
        allCards.forEach((c, idx) => {
            if (cards[idx].type === 'bomb') {
                c.classList.add('revealed', 'bomb');
                c.textContent = cards[idx].content;
            }
        });

        // Redirect to loser.html after a delay for the sound to play
        setTimeout(() => {
            window.location.href = 'loser.html';
        }, 1200);
    }

    // Win Condition
    function triggerWin() {
        gameOver = true;
        setTimeout(() => {
            alert('Congratulations! You found all the safe cards! You survived! 🎉');
        }, 300);
    }

    // Event Listeners
    resetBtn.addEventListener('click', initGame);
    bombCountInput.addEventListener('input', () => {
        bombSelectedDisplay.textContent = bombCountInput.value;
    });
    bombCountInput.addEventListener('change', initGame);

    // Start game initially
    initGame();
});
