const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const shape = document.getElementById("shape");
const color = document.getElementById("color");
const size = document.getElementById("size");
const sizeValue = document.getElementById("sizeValue");
const eraser = document.getElementById("eraser");
const clear = document.getElementById("clear");

let drawing = false;
let startX = 0;
let startY = 0;
let snapshot = null;
let eraseMode = false;

ctx.lineCap = "round";
ctx.lineJoin = "round";

function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
}

function applyStyle() {
    ctx.lineWidth = Number(size.value);
    ctx.strokeStyle = eraseMode ? "#ffffff" : color.value;
    ctx.fillStyle = eraseMode ? "#ffffff" : color.value;
}

canvas.addEventListener("pointerdown", (event) => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);

    const pos = getPosition(event);
    startX = pos.x;
    startY = pos.y;

    applyStyle();

    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (shape.value === "freehand") {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
    }
});

canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;

    const pos = getPosition(event);
    applyStyle();

    if (shape.value === "freehand" || eraseMode) {
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    } else {
        ctx.putImageData(snapshot, 0, 0);

        if (shape.value === "line") {
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        }

        else if (shape.value === "rectangle") {
            ctx.strokeRect(
                startX,
                startY,
                pos.x - startX,
                pos.y - startY
            );
        }

        else if (shape.value === "circle") {
            const radius = Math.sqrt(
                Math.pow(pos.x - startX, 2) +
                Math.pow(pos.y - startY, 2)
            );

            ctx.beginPath();
            ctx.arc(startX, startY, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
});

function stopDrawing() {
    if (!drawing) return;

    drawing = false;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

size.addEventListener("input", () => {
    sizeValue.textContent = size.value;
});

eraser.addEventListener("click", () => {
    eraseMode = !eraseMode;
    eraser.textContent = eraseMode ? "Drawing Mode" : "Eraser";
    eraser.style.background = eraseMode ? "#27ae60" : "#e67e22";
});

clear.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});

shape.addEventListener("change", () => {
    eraseMode = false;
    eraser.textContent = "Eraser";
    eraser.style.background = "#e67e22";
});