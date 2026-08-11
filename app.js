(function () {
  const LETTERS = ['A', 'B', 'C', 'D'];

  const screens = {
    start: document.getElementById('screen-start'),
    quiz: document.getElementById('screen-quiz'),
    feedback: document.getElementById('screen-feedback'),
    results: document.getElementById('screen-results'),
  };

  const els = {
    btnStart: document.getElementById('btn-start'),
    btnNext: document.getElementById('btn-next'),
    btnRestart: document.getElementById('btn-restart'),
    score: document.getElementById('score'),
    questionNumber: document.getElementById('question-number'),
    totalQuestions: document.getElementById('total-questions'),
    progressPercent: document.getElementById('progress-percent'),
    progressFill: document.getElementById('progress-fill'),
    questionCategory: document.getElementById('question-category'),
    questionText: document.getElementById('question-text'),
    answers: document.getElementById('answers'),
    feedbackCard: document.getElementById('feedback-card'),
    feedbackIcon: document.getElementById('feedback-icon'),
    feedbackTitle: document.getElementById('feedback-title'),
    feedbackText: document.getElementById('feedback-text'),
    feedbackAnswer: document.getElementById('feedback-answer'),
    resultsTrophy: document.getElementById('results-trophy'),
    resultsTitle: document.getElementById('results-title'),
    resultsSubtitle: document.getElementById('results-subtitle'),
    finalScore: document.getElementById('final-score'),
    finalTotal: document.getElementById('final-total'),
    statCorrect: document.getElementById('stat-correct'),
    statWrong: document.getElementById('stat-wrong'),
    statPercent: document.getElementById('stat-percent'),
    scoreRingFill: document.getElementById('score-ring-fill'),
  };

  let currentIndex = 0;
  let score = 0;
  let answered = false;

  const total = QUIZ_QUESTIONS.length;
  els.totalQuestions.textContent = total;
  els.finalTotal.textContent = total;

  initScoreRingGradient();

  function initScoreRingGradient() {
    const svg = document.querySelector('.score-ring');
    if (!svg || svg.querySelector('#scoreGradient')) return;

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'scoreGradient');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '0%');

    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('stop-color', '#7c5cff');

    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('stop-color', '#ec4899');

    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    svg.insertBefore(defs, svg.firstChild);
  }

  function showScreen(name) {
    Object.values(screens).forEach((screen) => screen.classList.remove('screen--active'));
    screens[name].classList.add('screen--active');
  }

  function startQuiz() {
    currentIndex = 0;
    score = 0;
    answered = false;
    els.score.textContent = '0';
    showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const q = QUIZ_QUESTIONS[currentIndex];
    answered = false;

    els.questionNumber.textContent = currentIndex + 1;
    els.questionCategory.textContent = q.category;
    els.questionText.textContent = q.question;

    const progress = Math.round((currentIndex / total) * 100);
    els.progressPercent.textContent = progress + '%';
    els.progressFill.style.width = progress + '%';

    els.answers.innerHTML = '';
    q.answers.forEach((text, i) => {
      const btn = document.createElement('button');
      btn.className = 'answer-btn';
      btn.type = 'button';
      btn.innerHTML =
        '<span class="answer-btn__letter">' + LETTERS[i] + '</span>' +
        '<span class="answer-btn__text">' + text + '</span>';
      btn.addEventListener('click', () => selectAnswer(i, btn));
      els.answers.appendChild(btn);
    });
  }

  function selectAnswer(index, btn) {
    if (answered) return;
    answered = true;

    const q = QUIZ_QUESTIONS[currentIndex];
    const isCorrect = index === q.correct;

    const buttons = els.answers.querySelectorAll('.answer-btn');
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === q.correct) b.classList.add('answer-btn--correct');
      if (i === index && !isCorrect) b.classList.add('answer-btn--wrong');
    });

    btn.classList.add('answer-btn--selected');

    if (isCorrect) {
      score++;
      els.score.textContent = score;
    }

    setTimeout(() => showFeedback(isCorrect, q), 400);
  }

  function showFeedback(isCorrect, question) {
    els.feedbackCard.classList.remove('is-correct', 'is-wrong');
    els.feedbackTitle.classList.remove('feedback-title--correct', 'feedback-title--wrong');

    if (isCorrect) {
      els.feedbackCard.classList.add('is-correct');
      els.feedbackIcon.textContent = '🎉';
      els.feedbackTitle.textContent = 'Правильно!';
      els.feedbackTitle.classList.add('feedback-title--correct');
      els.feedbackText.textContent = question.explanation;
      els.feedbackAnswer.innerHTML = '';
    } else {
      els.feedbackCard.classList.add('is-wrong');
      els.feedbackIcon.textContent = '😅';
      els.feedbackTitle.textContent = 'Не совсем...';
      els.feedbackTitle.classList.add('feedback-title--wrong');
      els.feedbackText.textContent = question.explanation;
      els.feedbackAnswer.innerHTML =
        'Правильный ответ: <strong>' + question.answers[question.correct] + '</strong>';
    }

    const isLast = currentIndex >= total - 1;
    els.btnNext.innerHTML = isLast
      ? 'Смотреть результат <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'
      : 'Дальше <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

    showScreen('feedback');
  }

  function nextQuestion() {
    currentIndex++;
    if (currentIndex >= total) {
      showResults();
    } else {
      showScreen('quiz');
      renderQuestion();
    }
  }

  function showResults() {
    const wrong = total - score;
    const percent = Math.round((score / total) * 100);

    els.finalScore.textContent = score;
    els.statCorrect.textContent = score;
    els.statWrong.textContent = wrong;
    els.statPercent.textContent = percent + '%';

    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (score / total) * circumference;
    els.scoreRingFill.style.strokeDashoffset = offset;

    if (percent === 100) {
      els.resultsTrophy.textContent = '🏆';
      els.resultsTitle.textContent = 'Идеально!';
      els.resultsSubtitle.textContent = 'Ты ответил на все вопросы без ошибок — легенда!';
    } else if (percent >= 70) {
      els.resultsTrophy.textContent = '🔥';
      els.resultsTitle.textContent = 'Отличный результат!';
      els.resultsSubtitle.textContent = 'Ты явно шаришь — так держать!';
    } else if (percent >= 40) {
      els.resultsTrophy.textContent = '💪';
      els.resultsTitle.textContent = 'Неплохо!';
      els.resultsSubtitle.textContent = 'Есть куда расти — попробуй ещё раз!';
    } else {
      els.resultsTrophy.textContent = '🎯';
      els.resultsTitle.textContent = 'Бывает!';
      els.resultsSubtitle.textContent = 'Не сдавайся — каждая попытка делает тебя умнее!';
    }

    showScreen('results');
  }

  els.btnStart.addEventListener('click', startQuiz);
  els.btnNext.addEventListener('click', nextQuestion);
  els.btnRestart.addEventListener('click', () => showScreen('start'));
})();
