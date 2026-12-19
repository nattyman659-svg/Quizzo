const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readJsonBank(fileName) {
  const filePath = path.join(__dirname, 'data', fileName);
  if (!fs.existsSync(filePath)) {
    return { questions: [], messages: null };
  }
const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw);

  if (Array.isArray(parsed)) {
    return { questions: parsed, messages: null };
  }

  return {
    questions: Array.isArray(parsed.questions) ? parsed.questions : [],
    messages: parsed.messages || null
  };
}

function normalizeQuestion(q) {
  const options = Array.isArray(q.options) ? [...q.options] : [];
  let answerIndex = 0;

  if (typeof q.answer === 'number' && q.answer >= 0 && q.answer < options.length) {
    answerIndex = q.answer;
  } else if (typeof q.answer === 'string') {
    const found = options.indexOf(q.answer);
    answerIndex = found >= 0 ? found : 0;
  }
  return {
    id: q.id,
    type: q.type || 'line',
    difficulty: q.difficulty || 'medium',
    display: q.display || '',
    question: q.question || '',
    options,
    answer: answerIndex
  };
}
function loadQuestionBank() {
  const primary = readJsonBank('questions.json');
  const extra = readJsonBank('questions_extra.json');

  const merged = [...primary.questions, ...extra.questions]
    .filter((q) => q && Array.isArray(q.options) && q.options.length > 0)
    .map(normalizeQuestion);

  const messages = {
    praise: primary.messages?.praise || extra.messages?.praise || ['Spot On!'],
    roast: primary.messages?.roast || extra.messages?.roast || ['Not Quite!']
  };

  return { questions: merged, messages };
}
function shuffleCopy(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
app.get('/api/next', (req, res) => {
  try {
    const { questions } = loadQuestionBank();
    if (questions.length === 0) {
      return res.status(404).json({ error: 'No questions available', questions: [] });
    }

    const roundQuestions = shuffleCopy(questions).slice(0, 8);
    res.json({ questions: roundQuestions });
  } catch (error) {
    console.error('Failed to load question bank:', error);
    res.status(500).json({ error: 'Failed to load questions', questions: [] });
  }
});
app.post('/api/answer', (req, res) => {
  const { id, choice } = req.body || {};
  const { questions, messages } = loadQuestionBank();
  const q = questions.find((item) => item.id === id);

  if (!q) {
    return res.status(404).json({ error: 'Question not found' });
  }

  const correctAnswer = q.options[q.answer];
  const isCorrect = choice === correctAnswer;
  const pool = isCorrect ? messages.praise : messages.roast;
  const message = pool[Math.floor(Math.random() * pool.length)];

  res.json({
    correct: isCorrect,
    correctAnswer,
    message
  });
});


app.listen(PORT, () => {
  console.log(`Quizzo server running at http://localhost:${PORT}`);
});