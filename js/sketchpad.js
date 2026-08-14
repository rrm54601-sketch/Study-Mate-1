/**
 * StudyMate - Interactive Sketchpad & Mind Map Canvas Module
 * HTML5 Canvas Whiteboard with smooth drawing, color picker, brush sizes & image download
 */

const SketchpadModule = (() => {
  let canvas = null;
  let ctx = null;
  let isDrawing = false;
  let currentColor = '#6366f1'; // Indigo default
  let currentSize = 4;
  let isEraser = false;

  function init() {
    canvas = document.getElementById('sketchCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    resizeCanvas();
    setupEventListeners();
  }

  function resizeCanvas() {
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    // Save existing contents before resize if needed
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(canvas, 0, 0);

    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;

    // Fill background dark
    ctx.fillStyle = '#0f1624';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Restore contents
    ctx.drawImage(tempCanvas, 0, 0);
  }

  function setupEventListeners() {
    window.addEventListener('resize', resizeCanvas);

    // Canvas Pointer Events (Supports Mouse & Touch)
    canvas.addEventListener('pointerdown', startDrawing);
    canvas.addEventListener('pointermove', draw);
    canvas.addEventListener('pointerup', stopDrawing);
    canvas.addEventListener('pointercancel', stopDrawing);

    // Color Pickers
    const colorDots = document.querySelectorAll('.color-picker-dot');
    colorDots.forEach(dot => {
      dot.addEventListener('click', (e) => {
        colorDots.forEach(d => d.classList.remove('active'));
        e.target.classList.add('active');
        currentColor = e.target.getAttribute('data-color');
        isEraser = false;
        const eraserBtn = document.getElementById('eraserBtn');
        if (eraserBtn) eraserBtn.classList.remove('active');
      });
    });

    // Brush Size Slider
    const sizeSlider = document.getElementById('brushSizeSlider');
    const sizeDisplay = document.getElementById('brushSizeDisplay');
    if (sizeSlider) {
      sizeSlider.addEventListener('input', (e) => {
        currentSize = parseInt(e.target.value, 10);
        if (sizeDisplay) sizeDisplay.innerText = `${currentSize}px`;
      });
    }

    // Tool Buttons
    const eraserBtn = document.getElementById('eraserBtn');
    const clearBtn = document.getElementById('clearCanvasBtn');
    const downloadBtn = document.getElementById('downloadCanvasBtn');

    if (eraserBtn) {
      eraserBtn.addEventListener('click', () => {
        isEraser = !isEraser;
        eraserBtn.classList.toggle('active', isEraser);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        ctx.fillStyle = '#0f1624';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        window.showToast('Canvas cleared', 'info');
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', downloadCanvasImage);
    }
  }

  function startDrawing(e) {
    isDrawing = true;
    ctx.beginPath();
    const rect = canvas.getBoundingClientRect();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);

    // Unlock 'Visual Mind' achievement on draw start
    const visualAch = window.AppState.achievements.find(a => a.id === 'ach-4');
    if (visualAch && !visualAch.unlocked) {
      visualAch.unlocked = true;
      window.saveStateToStorage();
      window.showToast('🏆 Achievement Unlocked: Visual Mind!', 'success');
    }
  }

  function draw(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.strokeStyle = isEraser ? '#0f1624' : currentColor;
    ctx.lineWidth = isEraser ? currentSize * 4 : currentSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function stopDrawing() {
    if (isDrawing) {
      isDrawing = false;
      ctx.closePath();
    }
  }

  function downloadCanvasImage() {
    const link = document.createElement('a');
    link.download = `studymate_sketch_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    window.showToast('PNG image downloaded!', 'success');
  }

  return {
    init,
    resizeCanvas
  };
})();

window.SketchpadModule = SketchpadModule;
