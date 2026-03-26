let plants = [];
let bubbles = [];
const palette = ['#cdb4db', '#ffc8dd', '#ffafcc', '#bde0fe', '#a2d2ff'];

function setup() {
  createCanvas(windowWidth, windowHeight);
  initPlants();
}

function initPlants() {
  plants = [];
  let count = 50; 
  for (let i = 0; i < count; i++) {
    // 1. 產生顏色屬性：從色票選取並加入透明度
    let col = color(random(palette));
    // 讓每根水草的透明度在 80 到 180 之間隨機，強化重疊時的透明特效
    col.setAlpha(random(80, 180)); 

    plants.push({
      // 基礎位置：均衡分佈在畫布寬度
      xBase: map(i, 0, count - 1, 20, width - 20),
      
      // 2. 產生顏色屬性
      color: col,
      // 3. 產生高度屬性：限制在視窗高度 2/3 以內
      h: random(height * 0.4, height * (2/3)),
      // 4. 產生粗細屬性：30 到 60 之間
      weight: random(30, 60),
      // 5. 產生搖晃頻率 (speed) 與初始相位 (noiseOff)
      speed: random(0.01, 0.02),
      noiseOff: random(1000)
    });
  }
}

function draw() {
  // 清除畫布以保持透明
  clear();
  // 設定背景顏色 #caf0f8，透明度約為 0.2 (255 * 0.2 ≈ 51)
  background(202, 240, 248, 51);

  // 使用 BLEND 模式處理透明顏色的疊加
  blendMode(BLEND);

  // 繪製水草
  for (let p of plants) {
    let segments = 30; // 每一根水草的分段
    noFill(); 
    stroke(p.color); 
    strokeWeight(p.weight); // 使用每根水草獨有的粗細
    strokeCap(ROUND); 
    strokeJoin(ROUND); 

    beginShape();
    for (let i = 0; i <= segments; i++) {
      let t = i / segments;  
      let y = height - t * p.h; 
      
      // 使用每根水草獨有的速度 (p.speed) 與偏移量 (p.noiseOff)
      let noiseVal = noise(frameCount * p.speed, i * 0.1 + p.noiseOff);
      // 擺動距離設為 200，並隨高度 (t) 增加
      let sway = map(noiseVal, 0, 1, -200, 200) * t;
      
      let posX = p.xBase + sway;  

      // curveVertex 需要重複第一個與最後一個點作為控制點
      if (i === 0) {
        curveVertex(posX, y); 
      }
      curveVertex(posX, y); 
      if (i === segments) {
        curveVertex(posX, y);
      }
    }
    endShape();
  }

  // 產生與更新水泡
  handleBubbles();
}

function handleBubbles() {
  // 隨機產生新的泡泡
  if (frameCount % 15 === 0) {
    bubbles.push({
      x: random(width),
      y: height + 20,
      size: random(10, 25),
      speed: random(1, 3),
      popY: random(height * 0.1, height * 0.7), // 隨機破掉的高度
      isPopping: false,
      popScale: 1.0
    });
  }

  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];

    if (!b.isPopping) {
      b.y -= b.speed;
      b.x += sin(frameCount * 0.05 + b.x) * 0.5; // 輕微左右晃動

      // 檢查是否到達破掉的高度
      if (b.y < b.popY) b.isPopping = true;

      // 繪製泡泡主體 (白色，透明度 0.5)
      noStroke();
      fill(255, 127); // 255 * 0.5 = 127
      circle(b.x, b.y, b.size);

      // 繪製高光小圓圈 (白色，透明度 0.7)
      fill(255, 178); // 255 * 0.7 = 178
      circle(b.x - b.size * 0.2, b.y - b.size * 0.2, b.size * 0.3);
    } else {
      // 破掉的效果：圓圈放大並變透明
      b.popScale += 0.15;
      let alpha = map(b.popScale, 1.0, 2.0, 127, 0);
      noFill();
      stroke(255, alpha);
      strokeWeight(2);
      circle(b.x, b.y, b.size * b.popScale);

      // 當完全透明後從陣列移除
      if (alpha <= 0) bubbles.splice(i, 1);
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initPlants(); // 視窗縮放時重新計算位置
}