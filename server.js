const express = require('express');
const app = express();
const PORT = 3000;
const data = require('./data/questions.json');
const extra =require('./data/questions_extra.json');

const questions =[...data.questions,...extra.questions];
const messages = data.messages;
app.use(express.json());
app.use(express.static('public'));


app.get('/api/next',(req,res) =>{
    const index = Math.floor(Math.random()*questions.length);
    const q = questions[index];

    const shuffled = [...q.options].sort(() => Math.random() - 0.5);

res.json({
    id: q.id,
    type:q.type,
    display: q.display,
    question : q.question,
    options : shuffled
});
});
app.post('/api/answer', (req, res) =>{
    const { id, choice } = req.body;

    const q = questions.find (item => item.id === id);
    if (!q) {
      return res.status(404).json({error : 'Question not found'});
    }
    const correct = choice === q.options[0];

    const list = correct ? messages.praise : messages.roast;
    const message = list[Math.floor(Math.random() * list.length)];
    res.json({correct, correctAnswer : q.options[0],message  
});
});


app.listen(PORT, () => {
    console.log(`Server is listening at http://localhost:${PORT}`);
}
);