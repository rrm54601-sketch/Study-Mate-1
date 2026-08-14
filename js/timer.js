/**
 * StudyMate - Timer & Soundscape Module
 * Includes Pomodoro logic, Fullscreen Focus mode, Web Audio Synthesizer soundscapes
 */

const TimerModule = (() => {
  let timerInterval = null;
  let mode = 'pomodoro'; // 'pomodoro' | 'shortBreak' | 'longBreak'
  let secondsLeft = 25 * 60;
  let totalSeconds = 25 * 60;
  let isRunning = false;

  // Web Audio API Sound Generator Context
  let audioCtx = null;
  let activeSound = null;
  let soundNodes = [];

  const MODES = {
    pomodoro: { name: 'Pomodoro', duration: 25 * 60 },
    shortBreak: { name: 'Short Break', duration: 5 * 60 },
    longBreak: { name: 'Long Break', duration: 15 * 60 }
  };

  function init() {
    setupEventListeners();
    updateDisplay();
    initSoundscapeControls();
  }

  function setupEventListeners() {
    // Mode Buttons
    const modeBtns = document.querySelectorAll('.mode-btn');
    modeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const selectedMode = e.target.getAttribute('data-mode');
        if (selectedMode && MODES[selectedMode]) {
          switchMode(selectedMode);
          modeBtns.forEach(b => b.classList.remove('active'));
          e.target.classList.add('active');
        }
      });
    });

    // Main Control Buttons
    const startBtn = document.getElementById('startTimerBtn');
    const resetBtn = document.getElementById('resetTimerBtn');
    const focusModeBtn = document.getElementById('focusModeBtn');

    if (startBtn) {
      startBtn.addEventListener('click', toggleTimer);
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', resetTimer);
    }
    if (focusModeBtn) {
      focusModeBtn.addEventListener('click', openFullscreenFocus);
    }

    // Fullscreen Exit
    const exitFocusBtn = document.getElementById('exitFocusBtn');
    if (exitFocusBtn) {
      exitFocusBtn.addEventListener('click', closeFullscreenFocus);
    }
  }

  function switchMode(newMode) {
    pauseTimer();
    mode = newMode;
    secondsLeft = MODES[newMode].duration;
    totalSeconds = MODES[newMode].duration;
    updateDisplay();
  }

  function toggleTimer() {
    if (isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    const startBtn = document.getElementById('startTimerBtn');
    if (startBtn) startBtn.innerText = 'Pause Focus';

    timerInterval = setInterval(() => {
      if (secondsLeft > 0) {
        secondsLeft--;
        updateDisplay();
      } else {
        onTimerComplete();
      }
    }, 1000);
  }

  function pauseTimer() {
    isRunning = false;
    clearInterval(timerInterval);
    const startBtn = document.getElementById('startTimerBtn');
    if (startBtn) startBtn.innerText = 'Start Focus';
  }

  function resetTimer() {
    pauseTimer();
    secondsLeft = totalSeconds;
    updateDisplay();
  }

  function updateDisplay() {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const timerText = document.getElementById('timerText');
    const timerTextFullscreen = document.getElementById('timerTextFullscreen');
    const circle = document.getElementById('timerProgressCircle');

    if (timerText) timerText.innerText = formatted;
    if (timerTextFullscreen) timerTextFullscreen.innerText = formatted;

    // SVG Circle Dash Offset calculation (Circumference ~ 816)
    if (circle) {
      const circumference = 816;
      const progress = secondsLeft / totalSeconds;
      const offset = circumference - (progress * circumference);
      circle.style.strokeDashoffset = offset;
    }

    // Update document title for easy tracking
    document.title = isRunning ? `(${formatted}) StudyMate` : 'StudyMate - Focus Workspace';
  }

  function onTimerComplete() {
    pauseTimer();
    playBeepSound();

    if (mode === 'pomodoro') {
      window.AppState.completedSessions++;
      window.AppState.totalFocusMinutes += 25;
      window.updateDashboardUI();
      window.saveStateToStorage();
      window.showToast('🎉 Pomodoro Session Completed! Take a well-earned break.', 'success');
    } else {
      window.showToast('🔔 Break ended! Ready to focus again?', 'info');
    }
    resetTimer();
  }

  /* Audio Synthesis (Native Web Audio API) */
  function getAudioContext() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function stopCurrentSound() {
    soundNodes.forEach(node => {
      try {
        if (node.stop) node.stop();
        if (node.disconnect) node.disconnect();
      } catch (e) {}
    });
    soundNodes = [];
    activeSound = null;

    document.querySelectorAll('.sound-tile').forEach(tile => {
      tile.classList.remove('playing');
    });
  }

  function initSoundscapeControls() {
    const tiles = document.querySelectorAll('.sound-tile');
    tiles.forEach(tile => {
      tile.addEventListener('click', () => {
        const soundType = tile.getAttribute('data-sound');

        if (activeSound === soundType) {
          stopCurrentSound();
          window.showToast('Soundscape muted', 'info');
        } else {
          stopCurrentSound();
          startSoundscape(soundType);
          tile.classList.add('playing');
          activeSound = soundType;
          window.showToast(`Playing ambient ${soundType}`, 'info');
        }
      });
    });
  }

  function startSoundscape(type) {
    const ctx = getAudioContext();

    if (type === 'rain') {
      // Create Pink/White Noise for Rain
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

      for (let i = 0; i < bufferSize; i++) {
        let white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.04; // low volume
        b6 = white * 0.115926;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(ctx.destination);
      whiteNoise.start();
      soundNodes.push(whiteNoise, filter);
    } 
    else if (type === 'binaural') {
      // Theta Waves 200Hz / 206Hz (6Hz difference)
      const oscLeft = ctx.createOscillator();
      const oscRight = ctx.createOscillator();
      const merger = ctx.createChannelMerger(2);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      oscLeft.frequency.value = 200;
      oscRight.frequency.value = 206;

      oscLeft.connect(merger, 0, 0); // Left channel
      oscRight.connect(merger, 0, 1); // Right channel

      merger.connect(gain);
      gain.connect(ctx.destination);

      oscLeft.start();
      oscRight.start();
      soundNodes.push(oscLeft, oscRight, gain);
    } 
    else if (type === 'waves') {
      // Ocean Surge LFO
      const oscMod = ctx.createOscillator();
      const gainMod = ctx.createGain();
      const noise = ctx.createBufferSource();

      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      oscMod.frequency.value = 0.15; // Slow swell
      gainMod.gain.value = 0.08;

      noise.connect(filter);
      filter.connect(gainMod);
      gainMod.connect(ctx.destination);

      noise.start();
      oscMod.start();
      soundNodes.push(noise, oscMod, gainMod);
    }
  }

  function playBeepSound() {
    try {
      const ctx = getAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch(e) {}
  }

  /* Fullscreen Ambient Canvas Visualizer */
  let particleAnimId = null;

  function openFullscreenFocus() {
    const overlay = document.getElementById('fullscreenFocusOverlay');
    if (!overlay) return;
    overlay.classList.add('active');
    initFocusCanvas();
  }

  function closeFullscreenFocus() {
    const overlay = document.getElementById('fullscreenFocusOverlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    if (particleAnimId) cancelAnimationFrame(particleAnimId);
  }

  function initFocusCanvas() {
    const canvas = document.getElementById('focusCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2 + 1,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 102, 241, ${p.alpha})`;
        ctx.fill();
      });
      particleAnimId = requestAnimationFrame(animate);
    }
    animate();
  }

  return {
    init
  };
})();

window.TimerModule = TimerModule;
