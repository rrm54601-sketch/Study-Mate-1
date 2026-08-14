/**
 * StudyMate - Flashcard & Interactive Quiz Module
 * Handles 3D Card flips, Deck selection, Modal card creation & Quiz Mode
 */

const FlashcardModule = (() => {
  let currentDeckIndex = 0;
  let currentCardIndex = 0;
  let isFlipped = false;

  // Quiz mode variables
  let isQuizMode = false;
  let quizScore = 0;
  let quizTotal = 0;

  function init() {
    renderDeckPills();
    renderCurrentCard();
    setupEventListeners();
  }

  function setupEventListeners() {
    // 3D Card Flip on Click
    const stage = document.getElementById('flashcardStage');
    if (stage) {
      stage.addEventListener('click', toggleCardFlip);
    }

    // Navigation Controls
    const prevBtn = document.getElementById('prevCardBtn');
    const nextBtn = document.getElementById('nextCardBtn');
    const masterBtn = document.getElementById('masterCardBtn');
    const newCardBtn = document.getElementById('openAddCardModalBtn');
    const quizBtn = document.getElementById('startQuizBtn');

    if (prevBtn) prevBtn.addEventListener('click', prevCard);
    if (nextBtn) nextBtn.addEventListener('click', nextCard);
    if (masterBtn) masterBtn.addEventListener('click', toggleMasteredState);
    if (newCardBtn) newCardBtn.addEventListener('click', openAddCardModal);
    if (quizBtn) quizBtn.addEventListener('click', startQuizSession);

    // Modal Events
    const saveCardBtn = document.getElementById('saveCardBtn');
    const closeModalBtn = document.getElementById('closeCardModalBtn');

    if (saveCardBtn) saveCardBtn.addEventListener('click', saveNewCard);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeCardModal);
  }

  function renderDeckPills() {
    const container = document.getElementById('deckSelectorPills');
    if (!container) return;

    container.innerHTML = '';
    window.AppState.decks.forEach((deck, idx) => {
      const pill = document.createElement('button');
      pill.className = `deck-pill ${idx === currentDeckIndex ? 'active' : ''}`;
      pill.innerText = deck.title;
      pill.addEventListener('click', () => {
        currentDeckIndex = idx;
        currentCardIndex = 0;
        isFlipped = false;
        renderDeckPills();
        renderCurrentCard();
      });
      container.appendChild(pill);
    });
  }

  function renderCurrentCard() {
    const activeDeck = window.AppState.decks[currentDeckIndex];
    const card3d = document.getElementById('flashcard3D');
    const frontText = document.getElementById('cardFrontText');
    const backText = document.getElementById('cardBackText');
    const categoryTag = document.getElementById('cardCategoryTag');
    const cardProgress = document.getElementById('cardProgressText');
    const masterBtn = document.getElementById('masterCardBtn');

    if (!activeDeck || !activeDeck.cards.length) {
      if (frontText) frontText.innerText = 'No cards in this deck yet. Click "+ Add New Card" to create one!';
      if (backText) backText.innerText = 'No cards available';
      if (cardProgress) cardProgress.innerText = '0 / 0';
      return;
    }

    const card = activeDeck.cards[currentCardIndex];

    // Reset flip state before updating content
    if (card3d) card3d.classList.remove('flipped');
    isFlipped = false;

    setTimeout(() => {
      if (frontText) frontText.innerText = card.front;
      if (backText) backText.innerText = card.back;
      if (categoryTag) categoryTag.innerText = card.category || 'General';
      if (cardProgress) cardProgress.innerText = `Card ${currentCardIndex + 1} of ${activeDeck.cards.length}`;

      if (masterBtn) {
        if (card.mastered) {
          masterBtn.innerHTML = '⭐ Mastered';
          masterBtn.classList.add('btn-primary');
          masterBtn.classList.remove('btn-secondary');
        } else {
          masterBtn.innerHTML = '☆ Mark Mastered';
          masterBtn.classList.add('btn-secondary');
          masterBtn.classList.remove('btn-primary');
        }
      }
    }, 150);
  }

  function toggleCardFlip() {
    const card3d = document.getElementById('flashcard3D');
    if (!card3d) return;
    isFlipped = !isFlipped;
    if (isFlipped) {
      card3d.classList.add('flipped');
    } else {
      card3d.classList.remove('flipped');
    }
  }

  function nextCard() {
    const activeDeck = window.AppState.decks[currentDeckIndex];
    if (!activeDeck || !activeDeck.cards.length) return;
    currentCardIndex = (currentCardIndex + 1) % activeDeck.cards.length;
    renderCurrentCard();
  }

  function prevCard() {
    const activeDeck = window.AppState.decks[currentDeckIndex];
    if (!activeDeck || !activeDeck.cards.length) return;
    currentCardIndex = (currentCardIndex - 1 + activeDeck.cards.length) % activeDeck.cards.length;
    renderCurrentCard();
  }

  function toggleMasteredState() {
    const activeDeck = window.AppState.decks[currentDeckIndex];
    if (!activeDeck || !activeDeck.cards[currentCardIndex]) return;

    const card = activeDeck.cards[currentCardIndex];
    card.mastered = !card.mastered;

    // Recalculate total mastered count
    let totalMastered = 0;
    window.AppState.decks.forEach(d => {
      d.cards.forEach(c => {
        if (c.mastered) totalMastered++;
      });
    });
    window.AppState.cardsMastered = totalMastered;
    window.updateDashboardUI();
    window.saveStateToStorage();

    renderCurrentCard();
    window.showToast(card.mastered ? '⭐ Card marked as Mastered!' : 'Card returned to review list', 'success');
  }

  /* Modal Card Creation */
  function openAddCardModal() {
    const modal = document.getElementById('addCardModal');
    if (modal) modal.classList.add('active');
  }

  function closeCardModal() {
    const modal = document.getElementById('addCardModal');
    if (modal) modal.classList.remove('active');
  }

  function saveNewCard() {
    const frontInput = document.getElementById('newCardFront');
    const backInput = document.getElementById('newCardBack');
    const categoryInput = document.getElementById('newCardCategory');

    if (!frontInput || !backInput) return;
    const front = frontInput.value.trim();
    const back = backInput.value.trim();
    const category = categoryInput ? categoryInput.value.trim() : 'General';

    if (!front || !back) {
      window.showToast('Please fill out both Front and Back card fields', 'warning');
      return;
    }

    const activeDeck = window.AppState.decks[currentDeckIndex];
    activeDeck.cards.push({
      front,
      back,
      category: category || 'General',
      mastered: false
    });

    window.saveStateToStorage();
    closeCardModal();

    frontInput.value = '';
    backInput.value = '';

    currentCardIndex = activeDeck.cards.length - 1;
    renderCurrentCard();
    window.showToast('✨ New Flashcard added successfully!', 'success');
  }

  /* Quiz Tester Session */
  function startQuizSession() {
    const activeDeck = window.AppState.decks[currentDeckIndex];
    if (!activeDeck || activeDeck.cards.length === 0) {
      window.showToast('No cards in this deck to start a quiz!', 'warning');
      return;
    }

    isQuizMode = true;
    quizScore = 0;
    quizTotal = activeDeck.cards.length;

    window.showToast(`🎯 Interactive Quiz started for: ${activeDeck.title}`, 'info');
    currentCardIndex = 0;
    renderCurrentCard();
  }

  return {
    init,
    renderCurrentCard
  };
})();

window.FlashcardModule = FlashcardModule;
