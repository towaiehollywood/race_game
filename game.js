// HTMLからキャンバス要素と2D描画コンテキストを取得
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// プレイヤーの初期設定
const player = {
    x: canvas.width / 2,
    y: canvas.height - 100,
    size: 30
};

// プレイヤーの移動速度
const playerSpeed = 5;

// 左右のボタン要素を取得
const leftButton = document.getElementById('leftButton');
const rightButton = document.getElementById('rightButton');

// 左右の移動状態を追跡する変数
let movingLeft = false;
let movingRight = false;

// 障害物とポイントアイテムの初期設定
const obstacles = [];
const obstacleSize = 30;
const obstacleSpeed = 2;
const obstacleSpawnInterval = 1000;
let lastObstacleSpawnTime = 0;

const points = [];
const pointSize = 20;
const pointSpeed = 1;
const pointSpawnInterval = 3000;
let lastPointSpawnTime = 0;

// ゲームの状態を管理する変数
let hearts = 3;
let isGameOver = false;
let score = 0;

// ボタンイベントリスナー
leftButton.addEventListener('mousedown', () => {
    movingLeft = true;
});
leftButton.addEventListener('mouseup', () => {
    movingLeft = false;
});
leftButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    movingLeft = true;
});
leftButton.addEventListener('touchend', () => {
    movingLeft = false;
});

rightButton.addEventListener('mousedown', () => {
    movingRight = true;
});
rightButton.addEventListener('mouseup', () => {
    movingRight = false;
});
rightButton.addEventListener('touchstart', (e) => {
    e.preventDefault();
    movingRight = true;
});
rightButton.addEventListener('touchend', () => {
    movingRight = false;
});

// キーボードイベントリスナー
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        movingLeft = true;
    } else if (e.key === 'ArrowRight') {
        movingRight = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') {
        movingLeft = false;
    } else if (e.key === 'ArrowRight') {
        movingRight = false;
    }
});

// ゲームの状態を更新する関数
function update() {
    if (isGameOver) return;

    // プレイヤーの位置を更新
    if (movingLeft) {
        player.x -= playerSpeed;
    }
    if (movingRight) {
        player.x += playerSpeed;
    }
    
    // 画面外に出ないように制限
    player.x = Math.max(0, Math.min(canvas.width, player.x));

    // 障害物を生成する
    if (Date.now() - lastObstacleSpawnTime > obstacleSpawnInterval) {
        const lane = Math.floor(Math.random() * 3);
        const xPos = (lane * 2 + 1) * (canvas.width / 6);
        obstacles.push({ x: xPos, y: -obstacleSize, size: obstacleSize });
        lastObstacleSpawnTime = Date.now();
    }
    
    // 障害物の位置を更新し、衝突判定と削除を行う
    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i];
        obstacle.y += obstacleSpeed;

        // 衝突判定
        if (player.x < obstacle.x + obstacle.size &&
            player.x + player.size > obstacle.x &&
            player.y < obstacle.y + obstacle.size &&
            player.y + player.size > obstacle.y) {
            
            hearts--;
            obstacles.splice(i, 1);

            if (hearts <= 0) {
                isGameOver = true;
            }
        }
        
        // 画面外に出た障害物を削除
        if (obstacle.y > canvas.height) {
            obstacles.splice(i, 1);
        }
    }

    // ポイントアイテムを生成する
    if (Date.now() - lastPointSpawnTime > pointSpawnInterval) {
        const lane = Math.floor(Math.random() * 3);
        const xPos = (lane * 2 + 1) * (canvas.width / 6);
        points.push({ x: xPos, y: -pointSize, size: pointSize });
        lastPointSpawnTime = Date.now();
    }
    
    // ポイントアイテムの位置を更新し、衝突判定と削除を行う
    for (let i = points.length - 1; i >= 0; i--) {
        const point = points[i];
        point.y += pointSpeed;

        // 衝突判定
        if (player.x < point.x + point.size &&
            player.x + player.size > point.x &&
            player.y < point.y + point.size &&
            player.y + point.size > point.y) {
            
            score += 100;
            points.splice(i, 1);
        }

        // 画面外に出たポイントアイテムを削除
        if (point.y > canvas.height) {
            points.splice(i, 1);
        }
    }
}

// 描画関数
function draw() {
    // キャンバスをクリア
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // プレイヤーを描画
    ctx.fillStyle = 'blue';
    ctx.fillRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);

    // 障害物を描画
    ctx.fillStyle = 'red';
    obstacles.forEach(obstacle => {
        ctx.fillRect(obstacle.x - obstacle.size / 2, obstacle.y - obstacle.size / 2, obstacle.size, obstacle.size);
    });

    // ポイントアイテムを描画
    ctx.fillStyle = 'green';
    points.forEach(point => {
        ctx.fillRect(point.x - point.size / 2, point.y - point.size / 2, point.size, point.size);
    });

    // ライフを円で描画
    ctx.fillStyle = 'red';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('残りライフ', 75, 30);
    for (let i = 0; i < hearts; i++) {
        ctx.beginPath();
        ctx.arc(45 + i * 30, 55, 10, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // スコアを描画
    ctx.fillStyle = 'black';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Score: ' + score, canvas.width - 20, 40);

    // ゲームオーバーの文字を描画
    if (isGameOver) {
        ctx.fillStyle = 'black';
        ctx.font = '48px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
    }
}

// ゲームループ
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// ゲーム開始
gameLoop();