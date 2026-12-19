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



app.listen(PORT, () => {
  console.log(`Quizzo server running at http://localhost:${PORT}`);
});