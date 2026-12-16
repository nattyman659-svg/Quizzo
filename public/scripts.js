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


const optionCard = document.querySelectorAll('#options .option-card');
const checkedOption = document.querySelector('#options input[name="answer"]:checked');
const firstOptionText = document.querySelector('#options .option-card .option-text');
const firstOptionRadio = document.querySelector('#options .option-card input[type="radio"]');




let questionList = [];
let currentIndex =0;
const ROUND_LENGTH = 8;
let score = 0;
let streak = 0;
let maxStreak = 0;
let correctCount = 0;
let activeQuestion = null;


async function fetchNextQuestion() {
    try{
   const response = await fetch('/api/next')
   if (!response.ok) {
    throw new Error(`Http error : ${response.status}`);

   }
const data = await response.json();

if (!Array(data.questions) || data.questions.length === 0 ){
    throw new Error('No questions found in JSON data');

}
questionList = data.questions;
currentIndex = 0 ;
const totalInRound = Math.min(ROUND_LENGTH, questionList.length);
if (currentQuestion) currentQuestion.textContent = currentIndex +1;
if(remainingQuestion) remainingQuestion.textContent + totalInRound;
renderQuestion(questionList[currentIndex]);
    }
    catch(error) {
console.error('Failed to fetch qoute: ',error);
if (quizQuestion) {
    quizQuestion.textContent = 'could not load questions right now.';
    }
  if (answerShower) {
    answerShower.textContent = 'Checkyour JSON path or local server.';
  }
}
}

function renderQuestion(q) {
  if (!q) return;

  quizType.textContent = q.type ;
  difficulty.textContent = q.difficulty;

  if (q.display) {
    questionDisplay.textContent= q.display;
    questionDisplay.style.display ='flex';

  }
  else {
    questionDisplay.textContent = '';
    questionDisplay.style.display = 'none' ;
  }

  if(Array.isArray(q.options)) {
    optionCards.forEach((card, index) => {
      const textEl = card.querySelector('optio-text');
      const radioEl = card.querySelector('input[type="radio"]');

      if (textEl){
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
  if (answerMotivation){
    answerMotivation.textContent = 'Pick an answer';
  }
  if (answerShower) {
    answerShower.textContent = '';
  }

  if (nextQuestionBtn) {
    nextQuestionBtn.disabled = true;
  }
}


function handleAnswer(){
  const checkedOption = document.querySelector('#options input[name="answer"]:checked');

if (!checkedOption || !activeQuestion) return;
const selectedIndex = Number(checkedOption.value);
const isCorrect = selectedIndex === activeQuestion.answer;

  optionCards.forEach((card, index) => {
    const radioEl = card.querySelector('input[type="radio"]');
    if (radioEl){
      radioEl.disabled = true;
    }
  if (index === activeQuestion.answer){
    card.classList.add('Correct');
  }
  else if ( index === selectedIndex && !isCorrect) {
    card.classList.add('Wrong');
  }
  });
  
  if (isCorrect){
    score += 10;
    streak += 1;
    correctCount += 1;
    maxStreak = Math.max(maxStreak,streak);

    if (answerMotivation){
      answerMotivation.textContent = 'Spot On !';
    }
    if(answerShower){
      answerShower.textContent = `Correct: ${activeQuestion.options[activeQuestion.answer]}`;
    }
  } else {
    streak = 0;
    if (answerMotivation) {
      answerMotivation.textContent = 'Not Quite !';

    }
    if (answerShower) {
      answerShower.textContent = `Answer: ${activeQuestion.options[activeQuestion.answer]}`;
    }
  }
  if (pointsNumber){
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

fetchNextQuestion();


