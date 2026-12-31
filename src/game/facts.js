// معلومات اللعبة اللي بتنبنى منها المراحل (season.js). كل سطر معلومة وحدة

const table = (text) => text.trim().split('\n').map((line) => line.split('|').map((cell) => cell.trim()));
