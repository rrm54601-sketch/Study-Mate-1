/**
 * StudyMate - Core Application & Router Module
 * Handles App State, Navigation, Data Persistence & Global UI Events
 */

const AppState = {
  activeTab: 'dashboard',
  totalFocusMinutes: 45,
  dailyGoalMinutes: 120,
  streakDays: 3,
  completedSessions: 4,
  cardsMastered: 12,

  // Flashcards state
  decks: [
    {
      id: 'deck-1',
      title: '💻 Computer Science & Algorithms',
      description: 'Key data structures, algorithms, and asymptotic complexity.',
      cards: [
        { front: 'What is the time complexity of Quick Sort in the average case?', back: 'O(N log N)', category: 'Algorithms', mastered: true },
        { front: 'What does ACID stand for in Database transactions?', back: 'Atomicity, Consistency, Isolation, Durability', category: 'Databases', mastered: false },
        { front: 'Explain the difference between Process and Thread.', back: 'A process is an executing program instance with isolated memory. A thread is a lightweight execution path within a process sharing memory.', category: 'OS', mastered: false },
        { front: 'What is a Hash Collision?', back: 'When two different keys produce the same hash index in a Hash Map. Resolved via Chaining or Open Addressing.', category: 'Data Structures', mastered: true }
      ]
    },
    {
      id: 'deck-2',
      title: '🧠 Neuroscience & Learning',
      description: 'Concepts on neuroplasticity, memory formation, and focus.',
      cards: [
        { front: 'What is Synaptic Plasticity?', back: 'The ability of synapses to strengthen or weaken over time, in response to increases or decreases in their activity.', category: 'Neuroscience', mastered: true },
        { front: 'How does Spaced Repetition enhance long-term retention?', back: 'By reviewing information at increasing intervals, taking advantage of the psychological spacing effect to slow memory decay.', category: 'Learning', mastered: false },
        { front: 'What role does Adenosine play in fatigue?', back: 'Adenosine builds up in the brain while awake, binding to receptors to induce sleepiness. Caffeine blocks these receptors.', category: 'Biology', mastered: true }
      ]
    }
  ],

  // Notes state
  notes: [
    {
      id: 'note-1',
      title: '🚀 Big-O Notation Cheatsheet',
      category: 'Computer Science',
      updatedAt: '2026-08-14',
      content: `# Big-O Complexity Quick Reference\n\n- O(1) - Constant Time (Hash Table Lookup)\n- O(log N) - Logarithmic (Binary Search)\n- O(N) - Linear (Simple Array Search)\n- O(N log N) - Linearithmic (Merge Sort, Quick Sort)\n- O(N^2) - Quadratic (Bubble Sort)\n\nTip: Always prioritize space complexity trade-offs in interview settings.`
    },
    {
      id: 'note-2',
      title: '🎯 Feynman Technique for Rapid Study',
      category: 'Productivity',
      updatedAt: '2026-08-13',
      content: `1. Choose a concept you want to learn.\n2. Teach it to a 12-year-old in simple words without jargon.\n3. Identify gaps in your explanation and go back to the source text.\n4. Simplify and refine your story with vivid analogies.`
    }
  ],

  // Achievements state
  achievements: [
    { id: 'ach-1', icon: '🔥', title: 'Focus Initiate', desc: 'Complete your first Pomodoro session', unlocked: true },
    { id: 'ach-2', icon: '⚡', title: 'Streak Master', desc: 'Maintain a 3-day study streak', unlocked: true },
    { id: 'ach-3', icon: '🃏', title: 'Card Shark', desc: 'Master 10 flashcards', unlocked: true },
    { id: 'ach-4', icon: '🎨', title: 'Visual Mind', desc: 'Create your first canvas drawing', unlocked: false },
    { id: 'ach-5', icon: '🏆', title: 'Centurion Focus', desc: 'Log 100 total study minutes', unlocked: false }
  ]
};

document.addEventListener('DOMContentLoaded', () => {
  // Load local storage data if available
  loadStateFromStorage();

  // Initialize Routers & Navigation
  initNavigation();

  // Initialize Sub-modules
  if (window.TimerModule) window.TimerModule.init();
  if (window.FlashcardModule) window.FlashcardModule.init();
  if (window.NotesModule) window.NotesModule.init();
  if (window.SketchpadModule) window.SketchpadModule.init();
  if (window.AnalyticsModule) window.AnalyticsModule.init();

  // Render Dashboard stats
  updateDashboardUI();
});

/* Local Storage Synchronization */
function saveStateToStorage() {
  try {
    localStorage.setItem('studymate_state', JSON.stringify(AppState));
  } catch (e) {
    console.error('Failed to save state to localStorage', e);
  }
}

function loadStateFromStorage() {
  try {
    const saved = localStorage.getItem('studymate_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      Object.assign(AppState, parsed);
    }
  } catch (e) {
    console.error('Failed to load state from localStorage', e);
  }
}

/* Navigation Controller */
function initNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const viewPanels = document.querySelectorAll('.view-panel');
  const headerTitle = document.getElementById('viewTitle');

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const tabTarget = item.getAttribute('data-tab');
      if (!tabTarget) return;

      // Update Nav active class
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      // Update Panels
      viewPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === `${tabTarget}-view`) {
          panel.classList.add('active');
        }
      });

      AppState.activeTab = tabTarget;

      // Update Top Header Title
      const titles = {
        dashboard: 'Study Workspace Overview',
        timer: 'Focus & Soundscape Studio',
        flashcards: '3D Flashcard & Knowledge Tester',
        notes: 'Smart Study Notebook',
        sketchpad: 'Visual Canvas & Whiteboard',
        analytics: 'Study Analytics & Achievements'
      };
      if (headerTitle) {
        headerTitle.innerText = titles[tabTarget] || 'StudyMate';
      }

      // Re-trigger Canvas resizing or SVG chart redrawing if required
      if (tabTarget === 'sketchpad' && window.SketchpadModule) {
        window.SketchpadModule.resizeCanvas();
      }
      if (tabTarget === 'analytics' && window.AnalyticsModule) {
        window.AnalyticsModule.renderCharts();
      }
    });
  });
}

/* Dashboard Summary Updates */
function updateDashboardUI() {
  const totalFocusEl = document.getElementById('dashTotalFocus');
  const streakEl = document.getElementById('dashStreak');
  const streakSidebarEl = document.getElementById('sidebarStreakCount');
  const cardsMasteredEl = document.getElementById('dashCardsMastered');
  const completedSessionsEl = document.getElementById('dashCompletedSessions');

  if (totalFocusEl) totalFocusEl.innerText = `${AppState.totalFocusMinutes} mins`;
  if (streakEl) streakEl.innerText = `${AppState.streakDays} Days`;
  if (streakSidebarEl) streakSidebarEl.innerText = `${AppState.streakDays} Days Fire`;
  if (cardsMasteredEl) cardsMasteredEl.innerText = AppState.cardsMastered;
  if (completedSessionsEl) completedSessionsEl.innerText = AppState.completedSessions;
}

/* Global Toast Notification Engine */
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const icons = {
    info: '💡',
    success: '✅',
    warning: '⚠️',
    error: '❌'
  };

  toast.innerHTML = `<span>${icons[type] || '💡'}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Global Exports
window.AppState = AppState;
window.saveStateToStorage = saveStateToStorage;
window.updateDashboardUI = updateDashboardUI;
window.showToast = showToast;
