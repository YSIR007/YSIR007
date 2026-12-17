// 两层使用同一组示例轮廓。滑块同时减小图纸的位移和角度偏差，终点完全重合。
export function setupAlignment(figure) {
  if (!figure) return;
  const slider = figure.querySelector("input");
  const ctx = figure.querySelector("canvas").getContext("2d");
  if (!ctx || typeof Path2D === "undefined") {
    figure.hidden = true;
    return;
  }

  const plate = new Path2D();
  plate.moveTo(-166, -64);
  plate.arcTo(-166, -88, -142, -88, 24);
  plate.lineTo(-56, -88);
  plate.lineTo(-30, -64);
  plate.lineTo(144, -64);
  plate.arcTo(166, -64, 166, -42, 22);
  plate.lineTo(166, 42);
  plate.arcTo(166, 64, 144, 64, 22);
  plate.lineTo(-30, 64);
  plate.lineTo(-56, 88);
  plate.lineTo(-142, 88);
  plate.arcTo(-166, 88, -166, 64, 24);
  plate.closePath();
  const holes = [[-91, 0, 47], [-144, -64, 8], [-144, 64, 8],
    [-68, -64, 8], [-68, 64, 8], [142, -40, 8], [142, 40, 8], [87, 0, 21]];
  for (const [x, y, radius] of holes) {
    plate.moveTo(x + radius, y);
    plate.arc(x, y, radius, 0, 2 * Math.PI);
  }
  if (plate.roundRect) plate.roundRect(-11, -38, 46, 76, 12);
  else plate.rect(-11, -38, 46, 76);

  function draw() {
    const offset = (100 - slider.valueAsNumber) / 100;
    ctx.setTransform(2.4, 0, 0, 2.4, 720, 360);
    ctx.clearRect(-300, -150, 600, 300);
    ctx.translate(-18, 6);
    ctx.rotate(-.16);

    // 银灰色实体表示工件，琥珀色线框表示从图纸映射得到的轮廓。
    const metal = ctx.createLinearGradient(-124, -110, 98, 112);
    metal.addColorStop(0, "#d1dddb");
    metal.addColorStop(.52, "#8099a1");
    metal.addColorStop(1, "#afc3c5");
    ctx.fillStyle = metal;
    ctx.fill(plate, "evenodd");
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#e8f2ed";
    ctx.stroke(plate);
    ctx.translate(66 * offset, -12 * offset);
    ctx.rotate(.33 * offset);
    ctx.strokeStyle = "#ffd596";
    ctx.lineWidth = 2;
    ctx.stroke(plate);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [x, y, radius] of holes) {
      ctx.moveTo(x - radius - 6, y);
      ctx.lineTo(x + radius + 6, y);
      ctx.moveTo(x, y - radius - 6);
      ctx.lineTo(x, y + radius + 6);
    }
    ctx.stroke();
    slider.setAttribute("aria-valuetext", offset ? `对齐进度 ${slider.value}%` : "轮廓已对齐");
  }

  slider.addEventListener("input", draw);
  draw();
}
