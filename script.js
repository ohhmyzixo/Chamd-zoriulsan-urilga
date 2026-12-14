const setupContainer = document.getElementById('setupContainer');
const gameContainer = document.getElementById('gameContainer');
const createLinkBtn = document.getElementById('createLinkBtn');
const shareBox = document.getElementById('shareBox');
const shareUrlInput = document.getElementById('shareUrl');
const copyBtn = document.getElementById('copyBtn');
const previewGameBtn = document.getElementById('previewGameBtn');

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const arrowCountEl = document.getElementById('arrowCount');
const hitCountEl = document.getElementById('hitCount');
const winModal = document.getElementById('winModal');
const loseModal = document.getElementById('loseModal');
const claimBtn = document.getElementById('claimBtn');
const prizeSection = document.getElementById('prizeSection');

let invitedPlace = '';
let invitedTime = '';
let arrowsLeft = 8;
let hitsCount = 0;
let gameOver = false;
let gameStarted = false;
let isAiming = false;

// 1. URL дээр болзооны мэдээлэл байгаа эсэхийг шалгах
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('place') && urlParams.has('time')) {
    invitedPlace = urlParams.get('place');
    invitedTime = urlParams.get('time');
    startGameMode();
}

createLinkBtn.addEventListener('click', () => {
    const place = document.getElementById('setupPlace').value.trim();
    const time = document.getElementById('setupTime').value.trim();

    if (!place || !time) {
        alert('Уулзах газар болон цагаа бичнэ үү! 😊');
        return;
    }

    invitedPlace = place;
    invitedTime = time;

    const baseUrl = window.location.origin + window.location.pathname;
    const generatedUrl = `${baseUrl}?place=${encodeURIComponent(place)}&time=${encodeURIComponent(time)}`;

    shareUrlInput.value = generatedUrl;
    shareBox.classList.remove('hidden');
});

copyBtn.addEventListener('click', () => {
    shareUrlInput.select();
    navigator.clipboard.writeText(shareUrlInput.value);
    copyBtn.textContent = 'Хуулагдлаа ✓';
    setTimeout(() => { copyBtn.textContent = 'Хуулах'; }, 2000);
});

previewGameBtn.addEventListener('click', () => {
    startGameMode();
});

function startGameMode() {
    setupContainer.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    if (!gameStarted) {
        gameStarted = true;
        update();
    }
}

// 2. ТОМ САРААНА, САРНАЙ ЦЭЦЭГС ДЭЛГЭРҮҮЛЭХ
function fillBackgroundWithBigFlowers() {
    const bigFlowers = ['🌹', '🪷', '🌺', '🌷', '🌸', '💐'];
    
    for (let i = 0; i < 45; i++) {
        setTimeout(() => {
            const flower = document.createElement('div');
            flower.classList.add('bg-flower');
            flower.textContent = bigFlowers[Math.floor(Math.random() * bigFlowers.length)];
            flower.style.left = (Math.random() * 96 - 2) + 'vw';
            flower.style.top = (Math.random() * 94 - 2) + 'vh';
            flower.style.fontSize = (Math.random() * 55 + 50) + 'px';
            document.body.appendChild(flower);
        }, i * 60);
    }

    setInterval(() => {
        const petal = document.createElement('div');
        petal.classList.add('falling-petal');
        petal.textContent = bigFlowers[Math.floor(Math.random() * bigFlowers.length)];
        petal.style.left = Math.random() * 100 + 'vw';
        petal.style.fontSize = (Math.random() * 26 + 24) + 'px';
        const duration = Math.random() * 3 + 3.5;
        petal.style.animationDuration = duration + 's';
        document.body.appendChild(petal);
        setTimeout(() => petal.remove(), duration * 1000);
    }, 300);
}

claimBtn.addEventListener('click', () => {
    claimBtn.classList.add('hidden');
    document.getElementById('displayPlace').textContent = invitedPlace;
    document.getElementById('displayTime').textContent = invitedTime;
    prizeSection.classList.remove('hidden');
    document.body.classList.add('celebrate-bg');
    fillBackgroundWithBigFlowers();
});

// 3. ТОГЛООМЫН ОБЪЕКТУУД БА ОЛОН БАЙ
let aim = { x: canvas.width / 2, y: 230 };

// 3 өөр хурд, зайтай хөдөлгөөнт бай
const targets = [
    { x: 220, y: 205, radius: 34, speed: 2.2, direction: 1, hit: false, scale: 0.78 }, // Алсын жижиг бай
    { x: 420, y: 245, radius: 42, speed: 3.1, direction: -1, hit: false, scale: 0.92 }, // Дунд бай
    { x: 600, y: 285, radius: 48, speed: 3.8, direction: 1, hit: false, scale: 1.05 } // Ойрын том бай
];

let arrows = [];
let hitEffects = []; // Оносон үеийн оч/зүрхний эффект

// Компьютер болон Утасны координатыг зөв тооцоолох функц
function getCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
    };
}

function shootArrow() {
    if (gameOver || arrowsLeft <= 0) return;

    arrows.push({
        startX: canvas.width / 2 + 35,
        startY: canvas.height - 25,
        targetX: aim.x,
        targetY: aim.y,
        progress: 0,
        speed: 0.055
    });

    arrowsLeft--;
    arrowCountEl.textContent = arrowsLeft;
}

// Компьютер (Mouse) удирдлага
canvas.addEventListener('mousemove', (e) => {
    aim = getCanvasCoords(e.clientX, e.clientY);
});

canvas.addEventListener('mousedown', (e) => {
    aim = getCanvasCoords(e.clientX, e.clientY);
    isAiming = true;
});

canvas.addEventListener('mouseup', () => {
    if (isAiming) {
        isAiming = false;
        shootArrow();
    }
});

// Гар утас (Touch) удирдлага - Хуруугаараа чирээд авахад харвана
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    aim = getCanvasCoords(touch.clientX, touch.clientY);
    isAiming = true;
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    aim = getCanvasCoords(touch.clientX, touch.clientY);
}, { passive: false });

canvas.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (isAiming) {
        isAiming = false;
        shootArrow();
    }
}, { passive: false });

// 4. НАРИЙН БОДИТ (REALISTIC) ОРЧИН ЗУРАХ
function drawEnvironment() {
    // Нар жаргах үеийн зөөлөн тэнгэр
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 250);
    skyGrad.addColorStop(0, '#5fa8d3');
    skyGrad.addColorStop(0.55, '#bee9e8');
    skyGrad.addColorStop(1, '#ffe5ec');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, 250);

    // Нар ба туяа
    const sunGrad = ctx.createRadialGradient(650, 80, 10, 650, 80, 90);
    sunGrad.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
    sunGrad.addColorStop(0.4, 'rgba(255, 224, 178, 0.4)');
    sunGrad.addColorStop(1, 'rgba(255, 224, 178, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(650, 80, 90, 0, Math.PI * 2);
    ctx.fill();

    // Зөөлөн үүлс
    drawCloud(140, 75, 0.9);
    drawCloud(380, 55, 0.7);
    drawCloud(560, 105, 0.6);

    // Алсын сүүдэртэй уулс (2 давхар)
    ctx.fillStyle = '#8e9aaf';
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(130, 145);
    ctx.lineTo(290, 225);
    ctx.lineTo(470, 130);
    ctx.lineTo(660, 220);
    ctx.lineTo(800, 155);
    ctx.lineTo(800, 250);
    ctx.fill();

    ctx.fillStyle = '#6c757d';
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(210, 165);
    ctx.lineTo(390, 240);
    ctx.lineTo(590, 160);
    ctx.lineTo(800, 250);
    ctx.fill();

    // Нарс моднууд (Алсын ойн зурвас)
    const treePositions = [40, 95, 160, 230, 580, 640, 705, 760];
    treePositions.forEach((tx, idx) => {
        drawPineTree(tx, 248, idx % 2 === 0 ? 0.85 : 0.7);
    });

    // Ногоон зүлэг (Гэрэл сүүдрийн уусалттай)
    const grassGrad = ctx.createLinearGradient(0, 248, 0, canvas.height);
    grassGrad.addColorStop(0, '#74c69d');
    grassGrad.addColorStop(0.4, '#52b788');
    grassGrad.addColorStop(1, '#2d6a4f');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, 248, canvas.width, canvas.height - 248);

    // Зүлгэн дээрх нарны гэрлийн зурвас ба өвсний ширхэг
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(260, 248);
    ctx.lineTo(540, 248);
    ctx.lineTo(760, canvas.height);
    ctx.lineTo(40, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Наагуурх өвс ба жижиг цэцэгс
    drawGrassTufts();
}

function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.arc(22, -6, 28, 0, Math.PI * 2);
    ctx.arc(46, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawPineTree(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Модны иш
    ctx.fillStyle = '#4a3525';
    ctx.fillRect(-5, -18, 10, 18);

    // Шилмүүст титэм (3 давхар)
    const greens = ['#1b4332', '#2d6a4f', '#40916c'];
    for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i];
        ctx.beginPath();
        ctx.moveTo(0, -85 + i * 18);
        ctx.lineTo(-28 + i * 4, -35 + i * 14);
        ctx.lineTo(28 - i * 4, -35 + i * 14);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}

function drawGrassTufts() {
    const tufts = [
        {x: 90, y: 390}, {x: 170, y: 330}, {x: 680, y: 350},
        {x: 720, y: 420}, {x: 130, y: 450}, {x: 620, y: 440}
    ];
    tufts.forEach(t => {
        ctx.strokeStyle = '#1b4332';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x - 6, t.y - 12);
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + 2, t.y - 15);
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(t.x + 8, t.y - 10);
        ctx.stroke();
    });
}

// 5. ОЛОН БАЙГ ГЭРЭЛ СҮҮДЭРТЭЙ ЗУРАХ
function drawTargets() {
    // Алсын байг эхэлж, ойрын байг сүүлд нь зурна (3D давхцал зөв харагдахын тулд)
    targets.forEach(t => {
        ctx.save();
        
        // Хэрэв оногдсон бол бүдгэрч унасан харагдана
        if (t.hit) {
            ctx.globalAlpha = 0.45;
        }

        // Газар дээрх сүүдэр
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(t.x, t.y + t.radius + 18 * t.scale, t.radius * 0.95, 9 * t.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Модон тулгуур хөл
        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = 6 * t.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(t.x - 14 * t.scale, t.y + 15 * t.scale);
        ctx.lineTo(t.x - 24 * t.scale, t.y + t.radius + 18 * t.scale);
        ctx.moveTo(t.x + 14 * t.scale, t.y + 15 * t.scale);
        ctx.lineTo(t.x + 24 * t.scale, t.y + t.radius + 18 * t.scale);
        ctx.stroke();

        // Байны модон хүрээ
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius + 3, 0, Math.PI * 2);
        ctx.fillStyle = '#4a2c18';
        ctx.fill();

        // Байны цагаригууд
        const colors = ['#e63946', '#f8f9fa', '#e63946', '#f8f9fa', '#ffb703'];
        const ratios = [1, 0.8, 0.6, 0.4, 0.22];

        for (let i = 0; i < ratios.length; i++) {
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.radius * ratios[i], 0, Math.PI * 2);
            ctx.fillStyle = colors[i];
            ctx.fill();
        }

        // Оносон бол тэмдэглэгээ (✓) харуулах
        if (t.hit) {
            ctx.fillStyle = '#2b9348';
            ctx.beginPath();
            ctx.arc(t.x, t.y, 18 * t.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'white';
            ctx.font = `bold ${Math.round(20 * t.scale)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✓', t.x, t.y);
        }

        ctx.restore();
    });
}

// 6. ХАРВАСАН СУМНУУД БА ОНОЛТЫН ЭФФЕКТ
function drawArrows() {
    arrows.forEach(a => {
        const curX = a.startX + (a.targetX - a.startX) * a.progress;
        const arcHeight = Math.sin(a.progress * Math.PI) * 65;
        const curY = a.startY + (a.targetY - a.startY) * a.progress - arcHeight;

        const scale = 1 - a.progress * 0.72;
        const length = 100 * scale;

        ctx.save();
        ctx.translate(curX, curY);
        const angle = Math.atan2(a.targetY - a.startY, a.targetX - a.startX);
        ctx.rotate(angle);

        // Модон иш
        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = 5 * scale;
        ctx.beginPath();
        ctx.moveTo(-length, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // Өд
        ctx.fillStyle = '#ff4d6d';
        ctx.beginPath();
        ctx.moveTo(-length, 0);
        ctx.lineTo(-length - 16 * scale, -8 * scale);
        ctx.lineTo(-length + 8 * scale, 0);
        ctx.lineTo(-length - 16 * scale, 8 * scale);
        ctx.closePath();
        ctx.fill();

        // Төмөр зэв
        ctx.fillStyle = '#ced4da';
        ctx.beginPath();
        ctx.moveTo(12 * scale, 0);
        ctx.lineTo(-4 * scale, -5 * scale);
        ctx.lineTo(-4 * scale, 5 * scale);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    });

    // Оносон үеийн зүрхэн оч
    for (let i = hitEffects.length - 1; i >= 0; i--) {
        let ef = hitEffects[i];
        ef.y -= 1.2;
        ef.alpha -= 0.025;
        if (ef.alpha <= 0) {
            hitEffects.splice(i, 1);
            continue;
        }
        ctx.save();
        ctx.globalAlpha = ef.alpha;
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💖 Онолоо!', ef.x, ef.y);
        ctx.restore();
    }
}

// 7. БОДИТ МЭТ 1-Р БИЕИЙН (POV) НУМ СУМ
function drawPOVBow() {
    const bowCenterX = canvas.width / 2 + (aim.x - canvas.width / 2) * 0.25;
    const bowCenterY = canvas.height - 15 + (aim.y - canvas.height / 2) * 0.12;
    const tilt = (aim.x - canvas.width / 2) * 0.0008;
    const pullBack = isAiming ? 25 : 0; // Чирэх үед хөвч илүү татагдана

    ctx.save();
    ctx.translate(bowCenterX, bowCenterY);
    ctx.rotate(tilt);

    // Нумны сүүдэр
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-175, 52);
    ctx.quadraticCurveTo(0, -130, 175, 52);
    ctx.stroke();

    // Нарийн модон судалтай нумны их бие
    const bowGrad = ctx.createLinearGradient(-175, 0, 175, 0);
    bowGrad.addColorStop(0, '#3d2210');
    bowGrad.addColorStop(0.3, '#8d5524');
    bowGrad.addColorStop(0.5, '#b07d4f');
    bowGrad.addColorStop(0.7, '#8d5524');
    bowGrad.addColorStop(1, '#3d2210');

    ctx.strokeStyle = bowGrad;
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(-175, 45);
    ctx.quadraticCurveTo(0, -138, 175, 45);
    ctx.stroke();

    // Савхин бариул
    ctx.strokeStyle = '#9e2a2b';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-28, -42);
    ctx.quadraticCurveTo(0, -47, 28, -42);
    ctx.stroke();

    // Нумны хөвч
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-175, 45);
    ctx.lineTo(0, 68 + pullBack);
    ctx.lineTo(175, 45);
    ctx.stroke();

    // Нуман дээрх бэлэн сум
    if (arrowsLeft > 0 && !gameOver) {
        const tipX = (aim.x - bowCenterX) * 0.16;
        const tipY = -105 + pullBack * 0.4;

        ctx.strokeStyle = '#6f4e37';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 68 + pullBack);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        // Сумны зүрхэн хошуу
        ctx.fillStyle = '#e63946';
        ctx.beginPath();
        ctx.moveTo(tipX, tipY - 12);
        ctx.lineTo(tipX - 8, tipY + 6);
        ctx.lineTo(tipX, tipY + 2);
        ctx.lineTo(tipX + 8, tipY + 6);
        ctx.closePath();
        ctx.fill();
    }

    ctx.restore();
}

// 8. ХАРАА (Crosshair)
function drawCrosshair() {
    ctx.save();
    const radius = isAiming ? 13 : 18;
    ctx.strokeStyle = isAiming ? '#ff0054' : '#d6336c';
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.arc(aim.x, aim.y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ff0054';
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(aim.x - radius - 7, aim.y);
    ctx.lineTo(aim.x - radius + 5, aim.y);
    ctx.moveTo(aim.x + radius - 5, aim.y);
    ctx.lineTo(aim.x + radius + 7, aim.y);
    ctx.moveTo(aim.x, aim.y - radius - 7);
    ctx.lineTo(aim.x, aim.y - radius + 5);
    ctx.moveTo(aim.x, aim.y + radius - 5);
    ctx.lineTo(aim.x, aim.y + radius + 7);
    ctx.stroke();

    ctx.restore();
}

// 9. ТОГЛООМЫН ҮНДСЭН ДАВТАЛТ
function update() {
    if (gameOver) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Оногдоогүй байнууд хөдлөх
    targets.forEach(t => {
        if (!t.hit) {
            t.x += t.speed * t.direction;
            if (t.x + t.radius > canvas.width - 70 || t.x - t.radius < 70) {
                t.direction *= -1;
            }
        }
    });

    // Сумнууд ба оносон эсэхийг шалгах
    for (let i = arrows.length - 1; i >= 0; i--) {
        let a = arrows[i];
        a.progress += a.speed;

        if (a.progress >= 1) {
            let hitSomething = false;

            // Ойрын байнуудаас эхэлж шалгах
            for (let j = targets.length - 1; j >= 0; j--) {
                let t = targets[j];
                if (!t.hit) {
                    const dist = Math.hypot(a.targetX - t.x, a.targetY - t.y);
                    if (dist <= t.radius + 4) {
                        t.hit = true;
                        hitSomething = true;
                        hitsCount++;
                        hitCountEl.textContent = hitsCount;
                        hitEffects.push({ x: t.x, y: t.y - 20, alpha: 1 });
                        break;
                    }
                }
            }

            arrows.splice(i, 1);

            // Бүх 3 байг оносон бол хожих
            if (hitsCount === targets.length) {
                gameOver = true;
                setTimeout(() => {
                    winModal.classList.remove('hidden');
                }, 350);
                return;
            }
        }
    }

    // Бүх сум дууссан бол хожигдох
    if (arrowsLeft === 0 && arrows.length === 0 && hitsCount < targets.length && !gameOver) {
        gameOver = true;
        document.getElementById('finalHits').textContent = hitsCount;
        loseModal.classList.remove('hidden');
    }

    drawEnvironment();
    drawTargets();
    drawArrows();
    drawPOVBow();
    drawCrosshair();

    requestAnimationFrame(update);
}