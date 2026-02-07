class GameState {
  constructor() {
    this.currentScreen = null;
    this.screens = {
      start: document.getElementById('start-screen'),
      battle: document.getElementById('battle-screen'),
      win: document.getElementById('win-screen'),
      loss: document.getElementById('loss-screen')
    };
  }

  showScreen(screenName) {
    // Hide all screens
    Object.values(this.screens).forEach(screen => {
      if (screen) screen.classList.remove('active');
    });

    // Show requested screen
    if (this.screens[screenName]) {
      this.screens[screenName].classList.add('active');
      this.currentScreen = screenName;
    }
  }
}

class QuestionGenerator {
  static generate(grade) {
    switch (grade) {
      case 'K-2': return this.generateK2();
      case '3-5': return this.generate3_5();
      case '6-8': return this.generate6_8();
      case '9-12': return this.generate9_12();
      default: return this.generateK2();
    }
  }

  static generateK2() {
    // Addition and Subtraction 0-20
    const isAddition = Math.random() > 0.5;
    const num1 = Math.floor(Math.random() * 20) + 1;
    const num2 = Math.floor(Math.random() * 20) + 1;

    let answer, text;
    if (isAddition) {
      answer = num1 + num2;
      text = `${num1} + ${num2} = ?`;
    } else {
      // Ensure positive result
      const max = Math.max(num1, num2);
      const min = Math.min(num1, num2);
      answer = max - min;
      text = `${max} - ${min} = ?`;
    }

    return this.createQuestionPacket(text, answer, 20);
  }

  static generate3_5() {
    // Multiplication (1-12) and Simple Division
    const isMult = Math.random() > 0.5;

    if (isMult) {
      const num1 = Math.floor(Math.random() * 12) + 1;
      const num2 = Math.floor(Math.random() * 12) + 1;
      return this.createQuestionPacket(`${num1} x ${num2} = ?`, num1 * num2, 50);
    } else {
      const num2 = Math.floor(Math.random() * 11) + 2; // Divisor 2-12
      const answer = Math.floor(Math.random() * 12) + 1;
      const num1 = num2 * answer;
      return this.createQuestionPacket(`${num1} ÷ ${num2} = ?`, answer, 20);
    }
  }

  static generate6_8() {
    // Pre-Algebra, Exponents, Fractions (simplified as decimals for now or string matching?)
    // Let's do Order of Operations or simple Linear Equations: 2x + 3 = 11
    const type = Math.random();

    if (type < 0.5) {
      // Simple Algebra: ax + b = c
      const x = Math.floor(Math.random() * 10) + 1;
      const a = Math.floor(Math.random() * 5) + 2;
      const b = Math.floor(Math.random() * 10) + 1;
      const c = a * x + b;
      return this.createQuestionPacket(`Solve for x: ${a}x + ${b} = ${c}`, x, 20);
    } else {
      // Exponents: x^2
      const base = Math.floor(Math.random() * 10) + 1;
      return this.createQuestionPacket(`${base}² = ?`, base * base, 50);
    }
  }

  static generate9_12() {
    // Algebra 2 / Pre-Calc concepts
    // Solve Quadratic via random roots? Or simple Log/Trig?
    // Let's do factoring: x^2 + bx + c = 0, find positive x?
    // Or derivatives of simple polynomials: d/dx (x^2) at x=3?

    const type = Math.random();

    if (type < 0.5) {
      // Derivative power rule: f(x) = x^n. f'(a) = ?
      const n = Math.floor(Math.random() * 3) + 2; // 2, 3, 4
      const a = Math.floor(Math.random() * 5) + 1;
      // f'(x) = n*x^(n-1)
      const ans = n * Math.pow(a, n - 1);
      return this.createQuestionPacket(`If f(x) = x^${n}, what is f'(${a})?`, ans, 100);
    } else {
      // Logarithms: log_b(x) = y
      const b = Math.floor(Math.random() * 3) + 2; // base 2,3,4
      const y = Math.floor(Math.random() * 4) + 1; // power
      const x = Math.pow(b, y);
      return this.createQuestionPacket(`log_${b}(${x}) = ?`, y, 10);
    }
  }

  static createQuestionPacket(text, answer, rangeVariance) {
    const options = new Set([answer]);
    let attempts = 0;
    while (options.size < 4 && attempts < 50) {
      attempts++;
      const variance = Math.floor(Math.random() * rangeVariance * 2) - rangeVariance;
      const opt = answer + variance;
      if (opt !== answer && opt >= 0) options.add(opt);
    }
    // Fill if needed
    while (options.size < 4) {
      options.add(Math.floor(Math.random() * 100));
    }

    return {
      text: text,
      correctAnswer: answer,
      options: Array.from(options).sort(() => Math.random() - 0.5)
    };
  }
}

class BattleSystem {
  constructor(game) {
    this.game = game;
    this.playerHp = 100;
    this.enemyHp = 100;
    this.isPlayerTurn = true;
  }

  start() {
    this.playerHp = 100;
    this.enemyHp = 100;
    this.updateHealthUI();
    this.nextTurn();
  }

  nextTurn() {
    const question = QuestionGenerator.generate(this.game.currentGrade);
    this.game.displayQuestion(question);
  }

  handleAnswer(selected, correct) {
    if (selected === correct) {
      this.game.spawnFloatingText("Correct!", 400, 300, '#2ecc71');
      this.game.triggerAttack('player');
      setTimeout(() => {
        this.damageEnemy(20);
        this.checkWinCondition();
      }, 500);
    } else {
      this.game.spawnFloatingText("Wrong!", 400, 300, '#e74c3c');
      this.game.triggerAttack('enemy');
      setTimeout(() => {
        this.damagePlayer(15);
        this.checkWinCondition();
      }, 500);
    }
  }

  damageEnemy(amount) {
    this.enemyHp = Math.max(0, this.enemyHp - amount);
    this.game.spawnFloatingText(`-${amount}`, 600, 250, '#fff');
    this.game.shakeScreen();
    this.updateHealthUI();
  }

  damagePlayer(amount) {
    this.playerHp = Math.max(0, this.playerHp - amount);
    this.game.spawnFloatingText(`-${amount}`, 200, 250, '#e74c3c');
    this.game.flashScreen();
    this.updateHealthUI();
  }

  updateHealthUI() {
    document.getElementById('hero-hp').style.width = `${this.playerHp}%`;
    document.getElementById('enemy-hp').style.width = `${this.enemyHp}%`;

    // Color changes based on HP
    const heroHpBar = document.getElementById('hero-hp');
    if (this.playerHp < 30) heroHpBar.style.backgroundColor = '#e74c3c';
    else if (this.playerHp < 60) heroHpBar.style.backgroundColor = '#f1c40f';
    else heroHpBar.style.backgroundColor = '#2ecc71';
  }

  checkWinCondition() {
    if (this.enemyHp <= 0) {
      setTimeout(() => {
        alert("VICTORY! You defeated the Number Monster!");
        // Return to Map
        this.game.state.showScreen('map');
      }, 1000);
    } else if (this.playerHp <= 0) {
      setTimeout(() => {
        alert("DEFEAT! Study more and try again!");
        this.game.state.showScreen('start');
      }, 1000);
    } else {
      setTimeout(() => this.nextTurn(), 1000); // Delay for next question
    }
  }
}

class Game {
  constructor() {
    this.state = new GameState();
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.currentGrade = 'K-2';

    this.canvas.width = 800;
    this.canvas.height = 600;

    this.battleSystem = new BattleSystem(this);
    this.floatingTexts = [];
    this.cameraOffset = { x: 0, y: 0 };
    this.animatingAttack = null; // 'player' or 'enemy'

    this.init();
  }

  init() {
    this.createScreens();
    this.state.showScreen('start');
    this.loop();
  }

  createScreens() {
    const uiLayer = document.getElementById('ui-layer');

    // Start Screen
    const startScreen = document.createElement('div');
    startScreen.id = 'start-screen';
    startScreen.className = 'screen';
    startScreen.innerHTML = `
            <h1>Math Quest</h1>
            <h2>Select Your Grade</h2>
            <div id="grade-selection">
                <button class="grade-btn" onclick="game.startGame('K-2')">Grades K-2</button>
                <button class="grade-btn" onclick="game.startGame('3-5')">Grades 3-5</button>
                <button class="grade-btn" onclick="game.startGame('6-8')">Grades 6-8</button>
                <button class="grade-btn" onclick="game.startGame('9-12')">Grades 9-12</button>
            </div>
        `;
    uiLayer.appendChild(startScreen);

    // Map Screen
    const mapScreen = document.createElement('div');
    mapScreen.id = 'map-screen';
    mapScreen.className = 'screen';
    mapScreen.innerHTML = `
            <h1>Galactic Map</h1>
            <div id="level-selection" style="display: flex; gap: 20px;">
                <button class="level-btn" onclick="game.startLevel(1)">Level 1<br>The Beginning</button>
                <button class="level-btn" onclick="game.startLevel(2)">Level 2<br>The Deep Space</button>
                <button class="level-btn" onclick="game.startLevel(3)">Level 3<br>Black Hole Boss</button>
            </div>
        `;
    uiLayer.appendChild(mapScreen);

    // Battle Screen
    const battleScreen = document.createElement('div');
    battleScreen.id = 'battle-screen';
    battleScreen.className = 'screen';
    battleScreen.innerHTML = `
            <div id="battle-ui">
                <div class="health-bars">
                    <div class="health-bar-container">
                        <div class="name-tag">Hero</div>
                        <div class="health-bar-fill" id="hero-hp" style="width: 100%"></div>
                    </div>
                    <div class="health-bar-container">
                        <div class="name-tag">Monster</div>
                        <div class="health-bar-fill" id="enemy-hp" style="width: 100%"></div>
                    </div>
                </div>
                <!-- Spacer -->
                <div style="flex-grow: 1;"></div>
                
                <div id="question-area">
                    <div id="question-text">Ready?</div>
                    <div id="answer-options">
                        <!-- Options injected here -->
                    </div>
                </div>
            </div>
        `;
    uiLayer.appendChild(battleScreen);

    this.state.screens.start = startScreen;
    this.state.screens.map = mapScreen;
    this.state.screens.battle = battleScreen;
  }

  startGame(grade) {
    this.currentGrade = grade;
    this.state.showScreen('map');
  }

  startLevel(level) {
    this.currentLevel = level;
    console.log(`Starting Level ${level}`);
    this.state.showScreen('battle');
    this.battleSystem.start();
  }

  displayQuestion(q) {
    const qText = document.getElementById('question-text');
    const optionsDiv = document.getElementById('answer-options');

    qText.innerText = q.text;
    optionsDiv.innerHTML = '';

    q.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.innerText = opt;
      btn.onclick = () => this.battleSystem.handleAnswer(opt, q.correctAnswer);
      optionsDiv.appendChild(btn);
    });
  }

  spawnFloatingText(text, x, y, color) {
    this.floatingTexts.push({
      text, x, y, color,
      life: 60, // frames
      offsetY: 0
    });
  }

  shakeScreen() {
    const container = document.getElementById('game-container');
    container.classList.add('shake');
    setTimeout(() => container.classList.remove('shake'), 500);
  }

  flashScreen() {
    const container = document.getElementById('game-container');
    container.classList.add('damage-flash');
    setTimeout(() => container.classList.remove('damage-flash'), 200);
  }

  triggerAttack(attacker) {
    this.animatingAttack = {
      attacker: attacker,
      timer: 0,
      duration: 20
    };
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }

  update() {
    // Update floating texts
    this.floatingTexts.forEach(ft => {
      ft.life--;
      ft.offsetY -= 1;
    });
    this.floatingTexts = this.floatingTexts.filter(ft => ft.life > 0);

    // Update Attack Animation
    if (this.animatingAttack) {
      this.animatingAttack.timer++;
      if (this.animatingAttack.timer >= this.animatingAttack.duration) {
        this.animatingAttack = null;
      }
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Background
    this.ctx.fillStyle = '#2c3e50';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Floor
    this.ctx.fillStyle = '#34495e';
    this.ctx.fillRect(0, 400, 800, 200);

    // Player Position Calculation
    let playerX = 150;
    let enemyX = 600;

    if (this.animatingAttack) {
      const progress = this.animatingAttack.timer / this.animatingAttack.duration;
      const lunge = Math.sin(progress * Math.PI) * 100; // Lunge forward and back

      if (this.animatingAttack.attacker === 'player') {
        playerX += lunge;
      } else {
        enemyX -= lunge;
      }
    }

    // Draw Player (Hero)
    this.drawHero(playerX, 350);

    // Draw Enemy (Monster)
    this.drawMonster(enemyX, 350);

    // Draw Floating Texts
    this.floatingTexts.forEach(ft => {
      this.ctx.fillStyle = ft.color;
      this.ctx.font = "bold 30px 'Press Start 2P', cursive";
      this.ctx.strokeStyle = 'black';
      this.ctx.lineWidth = 4;
      this.ctx.strokeText(ft.text, ft.x, ft.y + ft.offsetY);
      this.ctx.fillText(ft.text, ft.x, ft.y + ft.offsetY);
    });
  }

  drawHero(x, y) {
    // Simple shape-based Hero
    this.ctx.fillStyle = '#3498db'; // Head
    this.ctx.beginPath();
    this.ctx.arc(x, y, 30, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = '#2980b9'; // Body
    this.ctx.fillRect(x - 20, y + 30, 40, 60);

    // Eyes
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.arc(x - 10, y - 5, 8, 0, Math.PI * 2);
    this.ctx.arc(x + 10, y - 5, 8, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = 'black';
    this.ctx.beginPath();
    this.ctx.arc(x - 10, y - 5, 3, 0, Math.PI * 2);
    this.ctx.arc(x + 10, y - 5, 3, 0, Math.PI * 2);
    this.ctx.fill();
  }

  drawMonster(x, y) {
    // Simple shape-based Monster
    this.ctx.fillStyle = '#e74c3c'; // Body
    this.ctx.beginPath();
    this.ctx.arc(x, y + 40, 60, Math.PI, 0); // Semicircle top
    this.ctx.fillRect(x - 60, y + 40, 120, 50); // Body base
    this.ctx.fill();

    // Spikes
    this.ctx.fillStyle = '#c0392b';
    this.ctx.beginPath();
    this.ctx.moveTo(x - 40, y - 20);
    this.ctx.lineTo(x - 20, y + 10);
    this.ctx.lineTo(x - 60, y + 10);
    this.ctx.fill();

    // One big eye
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.arc(x, y + 20, 20, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.fillStyle = 'black';
    this.ctx.beginPath();
    this.ctx.arc(x, y + 20, 8, 0, Math.PI * 2);
    this.ctx.fill();

    // Teeth
    this.ctx.fillStyle = 'white';
    this.ctx.beginPath();
    this.ctx.moveTo(x - 30, y + 70);
    this.ctx.lineTo(x - 20, y + 90);
    this.ctx.lineTo(x - 10, y + 70);
    this.ctx.lineTo(x, y + 90);
    this.ctx.lineTo(x + 10, y + 70);
    this.ctx.lineTo(x + 20, y + 90);
    this.ctx.lineTo(x + 30, y + 70);
    this.ctx.fill();
  }
}

// Initialize Game
const game = new Game();
