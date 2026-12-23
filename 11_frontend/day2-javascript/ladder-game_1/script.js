const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let players = [];
let ladder = null;
let gameRunning = false;
let currentPlayerIndex = 0;
let ladderMarginX = 55;

// 캔버스는 실제 기기 해상도(devicePixelRatio)에 맞춰 또렷하게 그리고,
// 계산에 쓰는 "논리적" 크기는 아래 두 변수로 따로 관리한다.
let logicalWidth = 0;
let logicalHeight = 0;

// 가로 폭이 "늘어났을 때만" 반응하기 위해 마지막으로 반영한 컨테이너 폭을 기억해 둔다.
let lastAppliedWidth = null;
let resizeDebounceTimer = null;

// 완료된 플레이어의 결과: columnResults[도착한 컬럼 인덱스] = { playerName, resultText }
let columnResults = [];

// 파스텔톤 결과 배지 색상 (50% 투명도로 사용)
const PASTEL_BADGE_COLORS = ['#FFC2E2', '#C2E4FF', '#E3C2FF', '#FFEAB8', '#C2FFDA'];

// 기본 0.5배속 → 1.2배 → 1.1배를 추가로 곱해 더 빠르게 진행 (0.5 * 1.2 * 1.1 = 0.66배속)
const SPEED_MULTIPLIER = 0.5 * 1.2 * 1.1;
const BASE_PIXELS_PER_SECOND = 260;
const PIXELS_PER_SECOND = BASE_PIXELS_PER_SECOND * SPEED_MULTIPLIER;

// 플레이어 수 변경 시 입력 필드 업데이트
document.getElementById('playerCount').addEventListener('change', function() {
    const count = Math.max(2, Math.min(10, parseInt(this.value) || 2));
    this.value = count;
    updatePlayerInputs(count);
});

function updatePlayerInputs(count) {
    const container = document.getElementById('playerInputContainer');
    const existing = container.querySelectorAll('.input-field').length;

    if (existing < count) {
        for (let i = existing; i < count; i++) {
            const fieldDiv = document.createElement('div');
            fieldDiv.className = 'input-field';
            fieldDiv.innerHTML = `
                <label>플레이어 ${i + 1}</label>
                <input type="text" placeholder="이름" class="player-name-input" value="플레이어 ${i + 1}">
                <input type="text" placeholder="결과" class="player-result-input" value="">
            `;
            container.appendChild(fieldDiv);
        }
    } else {
        const fields = container.querySelectorAll('.input-field');
        for (let i = existing - 1; i >= count; i--) {
            fields[i].remove();
        }
    }
}

// ---------- 사다리 구조 생성 ----------
// 요구사항: 기둥과 기둥 사이(각 gap)마다 가로줄이 최소 2개 이상 위치해야 한다.
function generateLadder(playerCount) {
    const gapCount = playerCount - 1;
    // gap마다 최소 2개씩 배치할 여유 공간을 확보하기 위해 레벨 수를 넉넉히 잡는다 (너무 많아지지 않도록 상한도 둠)
    const levels = Math.min(24, Math.max(10, gapCount * 3, playerCount * 2));
    const rungs = Array.from({ length: levels }, () => []);

    function hasConflict(level, gap) {
        // 같은 레벨에서 바로 옆 gap과 겹치면 동시에 두 방향으로 이동하는 모순이 생기므로 금지
        return rungs[level].some((existingGap) => Math.abs(existingGap - gap) < 2);
    }

    function shuffledLevelIndexes() {
        const arr = Array.from({ length: levels }, (_, i) => i);
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function placeMinimumRungs(gap, minCount) {
        let placed = 0;
        for (const level of shuffledLevelIndexes()) {
            if (placed >= minCount) break;
            if (!hasConflict(level, gap)) {
                rungs[level].push(gap);
                placed++;
            }
        }
    }

    // 1단계: 모든 gap(기둥 사이)에 최소 2개씩 우선 배치 (순서를 섞어 특정 구간이 항상 유리해지지 않게)
    const gapOrder = Array.from({ length: gapCount }, (_, i) => i);
    for (let i = gapOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [gapOrder[i], gapOrder[j]] = [gapOrder[j], gapOrder[i]];
    }
    gapOrder.forEach((gap) => placeMinimumRungs(gap, 2));

    // 2단계: 남는 자리에 무작위로 가로줄을 더 추가해 사다리를 다채롭게 만든다
    for (let level = 0; level < levels; level++) {
        for (let gap = 0; gap < gapCount; gap++) {
            if (hasConflict(level, gap)) continue;
            if (Math.random() < 0.25) {
                rungs[level].push(gap);
            }
        }
        rungs[level].sort((a, b) => a - b);
    }

    ladder = { players: playerCount, levels: levels, rungs: rungs };
}

function refreshLadder() {
    if (gameRunning) return;
    generateLadder(ladder.players);
    columnResults = new Array(ladder.players).fill(null);
    drawLadder();
}

// ---------- 화면 크기 측정 ----------
function getAvailableWidth() {
    const container = document.querySelector('.container');
    const style = getComputedStyle(container);
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingRight = parseFloat(style.paddingRight) || 0;
    return Math.max(280, container.clientWidth - paddingLeft - paddingRight);
}

// 헤더/문구/버튼 등 캔버스 외에 세로로 차지하는 대략적인 공간을 계산
function estimateReservedVertical() {
    const h1 = document.querySelector('h1');
    const controls = document.getElementById('ladderControls');
    const hint = document.getElementById('hintText');
    const currentPlayer = document.getElementById('currentPlayerDisplay');
    const container = document.querySelector('.container');
    const containerStyle = getComputedStyle(container);
    const containerPadding = (parseFloat(containerStyle.paddingTop) || 0) + (parseFloat(containerStyle.paddingBottom) || 0);

    let used = containerPadding + 100; // 바깥 여백 + 스크롤바 등 여유분
    if (h1) used += h1.offsetHeight + 30;
    if (controls && controls.style.display !== 'none') used += controls.offsetHeight + 16;
    if (hint && hint.style.display !== 'none') used += hint.offsetHeight + 10;
    if (currentPlayer && currentPlayer.classList.contains('show')) used += currentPlayer.offsetHeight + 20;

    return used;
}

// ---------- 좌표 계산 (모두 "논리적" 크기 기준) ----------
// 이름/결과 텍스트가 캔버스 밖으로 잘리지 않도록 좌우 여백을 텍스트 길이에 맞춰 계산
function computeMarginX(playerList) {
    let maxHalf = 50;
    const edgeIndexes = [0, playerList.length - 1];

    edgeIndexes.forEach((i) => {
        const p = playerList[i];

        ctx.font = 'bold 15px Arial';
        const nameWidth = ctx.measureText(p.name).width;
        maxHalf = Math.max(maxHalf, nameWidth / 2 + 12);

        const resultText = p.result ? p.result : `결과 ${i + 1}`;
        ctx.font = 'bold 14px Arial';
        const resultWidth = ctx.measureText(resultText).width;
        maxHalf = Math.max(maxHalf, resultWidth / 2 + 12);

        // 완료 배지는 두 줄(이름 / 결과)로 표시되므로 각 줄의 너비만 고려하면 됨
        ctx.font = 'bold 13px Arial';
        const line1Width = ctx.measureText(p.name).width;
        const line2Width = ctx.measureText(`${resultText} 당첨!`).width;
        const badgeHalf = Math.max(line1Width, line2Width) / 2 + 14;
        maxHalf = Math.max(maxHalf, badgeHalf, 28);
    });

    return maxHalf;
}

function getGeometry() {
    const marginX = ladderMarginX;
    const marginTop = 60;
    const marginBottom = 90;
    const spacing = ladder.players > 1
        ? (logicalWidth - marginX * 2) / (ladder.players - 1)
        : 0;
    const levelHeight = (logicalHeight - marginTop - marginBottom) / ladder.levels;
    return { marginX, marginTop, marginBottom, spacing, levelHeight };
}

function columnX(col, geo) {
    return geo.marginX + col * geo.spacing;
}

function levelY(level, geo) {
    return geo.marginTop + level * geo.levelHeight;
}

// ---------- 캔버스 크기 적용 (고해상도 대응) ----------
// width/height는 "논리적" 크기(px). 실제 캔버스 해상도는 devicePixelRatio를 곱해
// 더 선명하게 그리고, 화면에 보이는 크기는 CSS로 논리적 크기와 동일하게 맞춘다.
function applyCanvasSize(width, height) {
    logicalWidth = Math.round(width);
    logicalHeight = Math.round(height);

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = logicalWidth + 'px';
    canvas.style.height = logicalHeight + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// 사다리 페이지에 처음 들어올 때: 현재 창 크기(가로+세로)에 맞춰 한 번에 꽉 차게 계산
function computeInitialLadderSize(playerCount, levels) {
    const availWidth = getAvailableWidth();
    const availHeight = Math.max(260, window.innerHeight - estimateReservedVertical());

    // 가로: 인원수에 비례해 필요한 만큼 확보하되, 화면 폭을 넘지 않게 제한
    const desiredWidth = Math.min(availWidth, Math.max(480, 88 * playerCount + 140));

    // 세로: 레벨 수에 비례한 "이상적인" 높이를 구하되, 화면 높이를 넘으면 줄여서
    //       페이지가 세로로 길어지지 않고 창 안에 들어오도록 한다.
    const naturalHeight = 34 * levels + 150;
    const desiredHeight = Math.max(280, Math.min(naturalHeight, availHeight));

    return { width: desiredWidth, height: desiredHeight };
}

// 창을 가로로 넓힐 때만 그만큼 사다리도 함께 커지도록 처리 (세로만 늘어나면 반응하지 않음)
function handleWindowResize() {
    if (!ladder || gameRunning) return;
    if (!document.getElementById('ladderSection').classList.contains('active')) return;

    clearTimeout(resizeDebounceTimer);
    resizeDebounceTimer = setTimeout(() => {
        const availWidth = getAvailableWidth();

        if (lastAppliedWidth === null) {
            lastAppliedWidth = availWidth;
            return;
        }

        // 가로 폭이 늘어난 경우에만 크기를 키운다 (줄어들 때는 CSS가 자연스럽게 축소해줌)
        if (availWidth > lastAppliedWidth + 4) {
            lastAppliedWidth = availWidth;
            const newWidth = Math.min(availWidth, Math.max(480, 88 * ladder.players + 140));
            const ratio = logicalHeight / logicalWidth;
            const newHeight = Math.max(280, newWidth * ratio);
            applyCanvasSize(newWidth, newHeight);
            drawLadder();
        } else {
            lastAppliedWidth = availWidth;
        }
    }, 150);
}

window.addEventListener('resize', handleWindowResize);

// ---------- 그리기 헬퍼 ----------
function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function drawWoodenPole(x, yTop, yBottom) {
    const grad = ctx.createLinearGradient(x - 7, 0, x + 7, 0);
    grad.addColorStop(0, '#8B5A2B');
    grad.addColorStop(0.35, '#D2985E');
    grad.addColorStop(0.5, '#E8B57F');
    grad.addColorStop(0.65, '#C98A52');
    grad.addColorStop(1, '#7A4A22');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, yTop);
    ctx.lineTo(x, yBottom);
    ctx.stroke();

    // 나무 마디 느낌의 결
    ctx.strokeStyle = 'rgba(90, 55, 20, 0.25)';
    ctx.lineWidth = 1.5;
    for (let y = yTop + 15; y < yBottom; y += 22) {
        ctx.beginPath();
        ctx.moveTo(x - 4, y);
        ctx.quadraticCurveTo(x, y + 6, x + 4, y + 2);
        ctx.stroke();
    }

    // 위쪽 동그란 손잡이 캡
    ctx.fillStyle = '#A9713F';
    ctx.beginPath();
    ctx.arc(x, yTop, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6B4423';
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

function drawWoodenRung(x1, x2, y) {
    const h = 12;
    const grad = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    grad.addColorStop(0, '#E8B57F');
    grad.addColorStop(0.5, '#C1874E');
    grad.addColorStop(1, '#8B5A2B');

    ctx.fillStyle = grad;
    roundRectPath(x1, y - h / 2, x2 - x1, h, 6);
    ctx.fill();
    ctx.strokeStyle = '#6B4423';
    ctx.lineWidth = 1.5;
    roundRectPath(x1, y - h / 2, x2 - x1, h, 6);
    ctx.stroke();

    // 나무 판자 결 무늬
    ctx.strokeStyle = 'rgba(90, 55, 20, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1 + 6, y - 2);
    ctx.lineTo(x2 - 6, y - 2);
    ctx.stroke();

    // 못 장식
    ctx.fillStyle = '#5A3717';
    ctx.beginPath();
    ctx.arc(x1 + 6, y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x2 - 6, y, 2, 0, Math.PI * 2);
    ctx.fill();
}

// 중앙이 뚫린(hollow) 하트 윤곽선 - 파스텔톤 50% 투명도, 두께 약 10px
function drawHeartOutline(cx, centerY, width, height, color) {
    const topCurveHeight = height * 0.3;
    const cy = centerY - height / 2;

    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(cx, cy + topCurveHeight);
    ctx.bezierCurveTo(cx, cy, cx - width / 2, cy, cx - width / 2, cy + topCurveHeight);
    ctx.bezierCurveTo(
        cx - width / 2, cy + (height + topCurveHeight) / 2,
        cx, cy + (height + topCurveHeight) / 2,
        cx, cy + height
    );
    ctx.bezierCurveTo(
        cx, cy + (height + topCurveHeight) / 2,
        cx + width / 2, cy + (height + topCurveHeight) / 2,
        cx + width / 2, cy + topCurveHeight
    );
    ctx.bezierCurveTo(cx + width / 2, cy, cx, cy, cx, cy + topCurveHeight);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
}

// 완료된 결과: 속이 빈 파스텔톤 하트 위에 "이름 / 결과" 두 줄 텍스트를 겹쳐서 표시
// (한 줄로 붙이면 옆 칸 배지와 글자가 겹치므로 두 줄로 나눠 폭을 줄인다)
function drawResultBadge(x, y, line1, line2, colorIndex) {
    const lineGap = 16;
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const width1 = ctx.measureText(line1).width;
    const width2 = ctx.measureText(line2).width;
    const maxTextWidth = Math.max(width1, width2);

    const HEART_SCALE = 0.7;
    const heartWidth = Math.max(maxTextWidth + 28, 66) * HEART_SCALE;
    const heartHeight = heartWidth * 0.85;

    drawHeartOutline(x, y, heartWidth, heartHeight, PASTEL_BADGE_COLORS[colorIndex % PASTEL_BADGE_COLORS.length]);

    // 하트 위에 겹쳐지는 두 줄 텍스트 (1줄: 플레이어명, 2줄: 결과 당첨!)
    ctx.fillStyle = '#7A3D63';
    ctx.fillText(line1, x, y - lineGap / 2);
    ctx.fillText(line2, x, y + lineGap / 2);
}

// ---------- 사다리 전체 그리기 ----------
function drawLadder() {
    ctx.clearRect(0, 0, logicalWidth, logicalHeight);
    const geo = getGeometry();

    // 세로 기둥
    for (let i = 0; i < ladder.players; i++) {
        const x = columnX(i, geo);
        drawWoodenPole(x, levelY(0, geo), levelY(ladder.levels, geo));
    }

    // 가로 발판
    for (let l = 0; l < ladder.levels; l++) {
        const y = levelY(l, geo);
        for (const rx of ladder.rungs[l]) {
            const x1 = columnX(rx, geo);
            const x2 = columnX(rx + 1, geo);
            drawWoodenRung(x1, x2, y);
        }
    }

    // 이름 라벨
    ctx.fillStyle = '#FF69B4';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    for (let i = 0; i < ladder.players; i++) {
        const x = columnX(i, geo);
        ctx.fillText(players[i].name, x, geo.marginTop - 20);
    }

    // 결과 라벨 (사다리 바로 아래) - 완료된 플레이어는 하트 배지 + 두 줄 텍스트로 표시
    const resultY = geo.marginTop + (ladder.levels * geo.levelHeight) + 45;
    for (let i = 0; i < ladder.players; i++) {
        const x = columnX(i, geo);
        const completed = columnResults[i];

        if (completed) {
            drawResultBadge(x, resultY, completed.playerName, `${completed.resultText || '결과 없음'} 당첨!`, i);
        } else {
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#00A8CC';
            const text = players[i].result ? players[i].result : `결과 ${i + 1}`;
            ctx.fillText(text, x, resultY);
        }
    }
}

// ---------- 경로 계산 (사다리 선을 그대로 따라감) ----------
function calculatePath(startCol) {
    const geo = getGeometry();
    let col = startCol;
    const points = [];

    points.push({ x: columnX(col, geo), y: levelY(0, geo) });

    for (let l = 0; l < ladder.levels; l++) {
        const y = levelY(l, geo);
        const levelRungs = ladder.rungs[l];
        let moved = false;

        for (const rx of levelRungs) {
            if (rx === col) {
                points.push({ x: columnX(col, geo), y: y });
                col = col + 1;
                points.push({ x: columnX(col, geo), y: y });
                moved = true;
                break;
            } else if (rx === col - 1) {
                points.push({ x: columnX(col, geo), y: y });
                col = col - 1;
                points.push({ x: columnX(col, geo), y: y });
                moved = true;
                break;
            }
        }

        if (!moved) {
            points.push({ x: columnX(col, geo), y: y });
        }
    }

    points.push({ x: columnX(col, geo), y: levelY(ladder.levels, geo) });
    return { points: points, result: col };
}

// ---------- 경로를 형광 핑크 선으로 그리기 ----------
function drawHighlightPath(points, upToIndex, partialX, partialY) {
    if (points.length === 0) return;

    ctx.save();
    ctx.strokeStyle = '#FF2D9E';
    ctx.shadowColor = '#FF2D9E';
    ctx.shadowBlur = 15;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i <= upToIndex; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    if (partialX !== undefined) {
        ctx.lineTo(partialX, partialY);
    }
    ctx.stroke();
    ctx.restore();

    // 현재 위치에 반짝이는 캐릭터 점
    const curX = partialX !== undefined ? partialX : points[upToIndex].x;
    const curY = partialY !== undefined ? partialY : points[upToIndex].y;
    ctx.save();
    ctx.shadowColor = '#FF2D9E';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#FF2D9E';
    ctx.beginPath();
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(curX, curY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// ---------- 페이지 전환 ----------
function goToLadderPage() {
    const playerCount = Math.max(2, Math.min(10, parseInt(document.getElementById('playerCount').value) || 2));

    players = [];
    const nameInputs = document.querySelectorAll('.player-name-input');
    const resultInputs = document.querySelectorAll('.player-result-input');

    for (let i = 0; i < playerCount; i++) {
        players.push({
            name: (nameInputs[i] && nameInputs[i].value) || `플레이어 ${i + 1}`,
            result: (resultInputs[i] && resultInputs[i].value) || '',
            index: i
        });
    }

    generateLadder(playerCount);
    columnResults = new Array(playerCount).fill(null);
    ladderMarginX = computeMarginX(players);

    document.getElementById('setupSection').style.display = 'none';
    document.getElementById('ladderSection').classList.add('active');
    document.getElementById('ladderControls').style.display = 'flex';
    document.getElementById('hintText').style.display = 'block';
    document.getElementById('currentPlayerDisplay').classList.remove('show');

    // 현재 창 크기(가로+세로)에 맞춰 사다리가 스크롤 없이 한 화면에 들어오도록 초기 크기를 계산
    const size = computeInitialLadderSize(playerCount, ladder.levels);
    applyCanvasSize(size.width, size.height);
    lastAppliedWidth = getAvailableWidth();

    drawLadder();
}

// 사다리 페이지 -> 설정 페이지로 돌아가기 (입력했던 이름/결과 값은 그대로 남아있음)
function goToSetupPage() {
    if (gameRunning) return;
    document.getElementById('setupSection').style.display = 'block';
    document.getElementById('ladderSection').classList.remove('active');
    lastAppliedWidth = null;
}

function beginGame() {
    gameRunning = true;
    currentPlayerIndex = 0;
    columnResults = new Array(ladder.players).fill(null);

    document.getElementById('ladderControls').style.display = 'none';
    document.getElementById('hintText').style.display = 'none';
    document.getElementById('currentPlayerDisplay').classList.add('show');

    playNextPlayer();
}

// ---------- 게임 진행 ----------
function playNextPlayer() {
    if (currentPlayerIndex >= players.length) {
        setTimeout(showResults, 500);
        return;
    }

    const player = players[currentPlayerIndex];
    document.getElementById('currentPlayerDisplay').textContent = `🎯 ${player.name}의 차례입니다!`;

    const pathData = calculatePath(currentPlayerIndex);
    animatePath(pathData);
}

// ---------- 선을 따라 부드럽게 이동하는 애니메이션 ----------
function animatePath(pathData) {
    const points = pathData.points;
    let segmentIndex = 0;

    function animateSegment() {
        if (segmentIndex >= points.length - 1) {
            // 최종 결과 텍스트를 해당 플레이어에 매칭하고, 도착한 컬럼 자리에 배지로 표시
            const resultPlayer = players[pathData.result];
            const finalResult = resultPlayer ? resultPlayer.result : '';
            players[currentPlayerIndex].finalResult = finalResult;
            columnResults[pathData.result] = {
                playerName: players[currentPlayerIndex].name,
                resultText: finalResult
            };

            drawLadder();
            drawHighlightPath(points, points.length - 1);

            currentPlayerIndex++;
            setTimeout(playNextPlayer, 700);
            return;
        }

        const p1 = points[segmentIndex];
        const p2 = points[segmentIndex + 1];
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const duration = Math.max(dist / PIXELS_PER_SECOND * 1000, 80);
        const startTime = performance.now();

        function frame(now) {
            const t = Math.min((now - startTime) / duration, 1);
            const curX = p1.x + (p2.x - p1.x) * t;
            const curY = p1.y + (p2.y - p1.y) * t;

            drawLadder();
            drawHighlightPath(points, segmentIndex, curX, curY);

            if (t < 1) {
                requestAnimationFrame(frame);
            } else {
                segmentIndex++;
                animateSegment();
            }
        }

        requestAnimationFrame(frame);
    }

    animateSegment();
}

// ---------- 결과 표시 ----------
function showResults() {
    gameRunning = false;

    const resultList = document.getElementById('resultList');
    resultList.innerHTML = '';

    players.forEach((player) => {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'result-item';
        resultDiv.innerHTML = `
            <div class="player-name">🎪 ${player.name}</div>
            <div class="result-text">→ ${player.finalResult || '(결과 없음)'}</div>
        `;
        resultList.appendChild(resultDiv);
    });

    document.getElementById('resultPopup').classList.add('show');
}

// 팝업의 X 버튼: "다시 하기"와 달리 팝업만 닫고, 방금 진행한 사다리와 결과 배지는 그대로 확인할 수 있게 둔다
function closeResultPopup() {
    document.getElementById('resultPopup').classList.remove('show');
}

// ---------- 게임 초기화 ----------
function resetGame() {
    document.getElementById('resultPopup').classList.remove('show');
    document.getElementById('setupSection').style.display = 'block';
    document.getElementById('ladderSection').classList.remove('active');
    gameRunning = false;
    currentPlayerIndex = 0;
    columnResults = [];
    lastAppliedWidth = null;
}

// ---------- 전체 페이지에 은은하게 반짝이는 효과 ----------
function createSparkles() {
    const overlay = document.getElementById('sparkleOverlay');
    if (!overlay) return;
    const count = 32;
    for (let i = 0; i < count; i++) {
        const s = document.createElement('div');
        s.className = 'sparkle';
        const size = 4 + Math.random() * 6;
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.left = Math.random() * 100 + '%';
        s.style.top = Math.random() * 100 + '%';
        s.style.animationDuration = (2 + Math.random() * 2.5) + 's';
        s.style.animationDelay = (Math.random() * 4) + 's';
        overlay.appendChild(s);
    }
}

// ---------- 배경음악 ----------
// 이 HTML/CSS/JS 파일과 같은 폴더에 bgm.mp3 파일을 넣으면 배경음악으로 재생됩니다.
// (저작권이 있는 시판 음원 파일 자체는 여기 담을 수 없어 재생 장치만 미리 연결해 두었습니다)
// 브라우저의 자동재생 정책 때문에 페이지를 처음 클릭하는 순간 재생을 시작하고,
// 이후에는 화면이 바뀌거나(설정<->사다리<->결과) 게임을 다시 시작해도 끊기지 않고
// 하나의 <audio> 엘리먼트가 계속 이어서 재생합니다.
const bgm = document.getElementById('bgm');
let bgmStarted = false;
let bgmMuted = false;

function startBgmOnce() {
    if (bgmStarted || !bgm) return;
    bgmStarted = true;
    bgm.volume = 0.45;
    bgm.play().catch(() => {
        // 음원 파일이 없거나 브라우저가 자동재생을 막은 경우 - 다음 클릭 때 다시 시도
        bgmStarted = false;
    });
}
document.addEventListener('click', startBgmOnce);

function toggleMute() {
    if (!bgm) return;
    bgmMuted = !bgmMuted;
    bgm.muted = bgmMuted;

    const btn = document.getElementById('muteToggle');
    if (btn) {
        btn.textContent = bgmMuted ? '🔇' : '🔈';
        btn.classList.toggle('muted', bgmMuted);
    }
    if (!bgmMuted) {
        startBgmOnce();
    }
}

// ---------- 초기화 ----------
updatePlayerInputs(4);
createSparkles();
