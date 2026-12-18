const quizCard = document.getElementById('quiz-card');
const statusCard = document.getElementById('status-card');
const options = document.getElementById('options');
const streakNumber = document.getElementById('streak-number');
const pointsNumber = document.getElementById('points-number');
const quizType = document.getElementById('quiz-type');
const difficulty = document.getElementById('difficulty');
const currentQuestion = document.getElementById('current-question');
const remainingQuestion = document.getElementById('remaining-questions');
const questionDisplay = document.getElementById('question-display');
const quizQuestion = document.getElementById('quiz-question');
const answerMotivation = document.getElementById('answer-motivation');
const answerShower = document.getElementById('answer-shower');
const nextQuestionBtn = document.getElementById('next-question-btn');
const rank = document.getElementById('rank');
const statusDisplay = document.getElementById('status-display');
const statusDetail = document.getElementById('status-detail');
const statScore = document.getElementById('stat-score');
const statAccuracy = document.getElementById('stat-accuracy');
const statStreak = document.getElementById('stat-streak');
const playAgainBtn = document.getElementById('play-again-btn');

const optionCards = document.querySelectorAll('#options .option-card');

let questionList = [];
let currentIndex = 0;
const ROUND_LENGTH = 8;
let score = 0;
let streak = 0;
let maxStreak = 0;
let correctCount = 0;
let activeQuestion = null;

async function fetchNextQuestion() {
  try {
    const response = await fetch('/api/next');
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();
    console.log('API payload:', data);

    if (!Array.isArray(data.questions) || data.questions.length === 0) {
      throw new Error('No questions found in JSON data');
    }

    questionList = data.questions;
    currentIndex = 0;
    activeQuestion = questionList[currentIndex];

    const totalInRound = Math.min(ROUND_LENGTH, questionList.length);
    if (currentQuestion) currentQuestion.textContent = currentIndex + 1;
    if (remainingQuestion) remainingQuestion.textContent = totalInRound;

    renderQuestion(activeQuestion);
  } catch (error) {
    console.error('Failed to fetch questions:', error);
    if (quizQuestion) {
      quizQuestion.textContent = 'Could not load questions right now.';
    }
    if (answerShower) {
      answerShower.textContent = 'Check your JSON path or local server.';
    }
  }
}

function renderQuestion(q) {
  if (!q) return;

  if (quizType) quizType.textContent = q.type ?? '';
  if (difficulty) difficulty.textContent = q.difficulty ?? '';

  if (questionDisplay) {
    if (q.display) {
      questionDisplay.textContent = q.display;
      questionDisplay.style.display = 'flex';
    } else {
      questionDisplay.textContent = '';
      questionDisplay.style.display = 'none';
    }
  }

  if (quizQuestion) {
    quizQuestion.textContent = q.question ?? '';
  }

  if (Array.isArray(q.options)) {
    optionCards.forEach((card, index) => {
      const textEl = card.querySelector('.option-text');
      const radioEl = card.querySelector('input[type="radio"]');

      if (textEl) {
        textEl.textContent = q.options[index] ?? '';
      }

      if (radioEl) {
        radioEl.value = index;
        radioEl.checked = false;
        radioEl.disabled = false;
      }

      card.classList.remove('correct', 'wrong', 'selected');
    });
  }

  if (answerMotivation) {
    answerMotivation.textContent = 'Pick an answer';
  }
  if (answerShower) {
    answerShower.textContent = '';
  }
  if (nextQuestionBtn) {
    nextQuestionBtn.disabled = true;
  }
}

function handleAnswer() {
  const checkedOption = document.querySelector('#options input[name="answer"]:checked');

  if (!checkedOption || !activeQuestion) return;

  const selectedIndex = Number(checkedOption.value);
  const isCorrect = selectedIndex === activeQuestion.answer;

  optionCards.forEach((card, index) => {
    const radioEl = card.querySelector('input[type="radio"]');
    if (radioEl) {
      radioEl.disabled = true;
    }

    if (index === activeQuestion.answer) {
      card.classList.add('correct');
    } else if (index === selectedIndex && !isCorrect) {
      card.classList.add('wrong');
    }
  });

  if (isCorrect) {
    score += 10;
    streak += 1;
    correctCount += 1;
    maxStreak = Math.max(maxStreak, streak);

    if (answerMotivation) {
      answerMotivation.textContent = 'Spot On!';
    }
    if (answerShower) {
      answerShower.textContent = `Correct: ${activeQuestion.options[activeQuestion.answer]}`;
    }
  } else {
    streak = 0;

    if (answerMotivation) {
      answerMotivation.textContent = 'Not Quite!';
    }
    if (answerShower) {
      answerShower.textContent = `Answer: ${activeQuestion.options[activeQuestion.answer]}`;
    }
  }

  if (pointsNumber) {
    pointsNumber.textContent = score;
  }
  if (streakNumber) {
    streakNumber.textContent = streak;
  }
  if (nextQuestionBtn) {
    nextQuestionBtn.disabled = false;
  }
}

if (options) {
  options.addEventListener('change', handleAnswer);
}
function handleNextQuestion(){
  const maxQuestions = Math.min(ROUND_LENGTH,questionList.length);
  currentIndex += 1;
  if (currentIndex >= maxQuestions)
  {
    showSummary(); 
    return;
  }

  activeQuestion = questionList[currentIndex];
  if (currentQuestion){
    currentQuestion.textContent = currentIndex + 1;
  }

  renderQuestion(activeQuestion);
}

if (nextQuestionBtn) {
  nextQuestionBtn.addEventListener('click', handleNextQuestion);
}

function showSummary(){
const totalPlayed = Math.min(ROUND_LENGTH, questionList.length);
const accuracy = totalPlayed > 0 ? Math.round((correctCount / totalPlayed) * 100): 0 ;

let rankTitle = "Rookie";
let headline = "Warm Up Completed";
let detail = "Solid Start But Could be more. Try again."

if (accuracy>= 85){
  rankTitle = 'Grand Master';
  headline = 'Legend for a reason';
  detail = 'You completely nailed it. You are a legend.';
} else if (accuracy>= 65){
  rankTitle = 'Master';
  headline = 'Sharp Mind';
  detail = 'You read the board like you wrote the question bank.';
} else if (accuracy>= 45){
  rankTitle = 'Heroic';
  headline = 'Strong Round';
  detail = 'Good instincts—tighten up the misses for a top rank.';
}

if (rank) rank.textContent = rankTitle;
if (statusDisplay)  statusDisplay.textContent = headline;
if (statusDetail) statusDetail.textContent = detail;


if (statScore) statScore.textContent = score ;
if (statAccuracy) statAccuracy.textContent = `${accuracy}%`;
if (statStreak) statStreak.textContent = maxStreak;

if (quizCard) quizCard.style.display = 'none';
if (statusCard) statusCard.style.display = ' flex'; 
}

function resetGame(){

currentIndex = 0;
score = 0;
streak = 0;
maxStreak = 0;
correctCount = 0;
activeQuestion = null;

if (pointsNumber) pointsNumber.textContent = 0 ;
if (streakNumber) streakNumber.textContent = 0 ;

if (statusCard) statusCard.style.display = 'none';
if (quizCard) quizCard.style.display = 'flex';

fetchNextQuestion();
}

if (playAgainBtn) {
  playAgainBtn.addEventListener('click', resetGame);

}



fetchNextQuestion();