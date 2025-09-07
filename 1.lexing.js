const { stl } = require("./constants");

function getTokenProperties(token) {
  const operators = ['+', '-', '*', '/', '>', '<', '=='];
  
  if (!isNaN(token)) return { type: "Number", value: Number(token) };
  if (token === "(" || token === ")") return { type: "Parenthesis", value: token };
  if (operators.includes(token)) return { type: "Operator", value: token };  // Changed
  if (token === "=") return { type: "Assignment", value: token };
  if (token === "if") return { type: "Conditional", value: token };
  if (token === "then") return { type: "Then", value: token };
  if (token === "else") return { type: "Else", value: token };
  if (token.startsWith('"') && token.endsWith('"')) return { type: "String", value: token.slice(1, -1) };
  return { type: "Identifier", value: token };
}

function tokenize(code) {
  const tokens = [];
  let current = "";
  let inString = false;

  for (let i = 0; i < code.length; i++) {
    const char = code[i];
    
    if (char === '"') {
      if (inString) {
        tokens.push(getTokenProperties('"' + current + '"'));
        current = "";
      }
      inString = !inString;
      continue;
    }

    if (inString) {
      current += char;
      continue;
    }

    if (char === '=' && code[i+1] === '=') {
      if (current) tokens.push(getTokenProperties(current));
      tokens.push(getTokenProperties('=='));
      i++;
      current = "";
      continue;
    }

    if (['+', '-', '*', '/', '>', '<', '=', '(', ')', ','].includes(char)) {
      if (current) tokens.push(getTokenProperties(current));
      tokens.push(getTokenProperties(char));
      current = "";
      continue;
    }

    if (char === " " || char === "\t") {
      if (current) tokens.push(getTokenProperties(current));
      current = "";
      continue;
    }

    current += char;
  }

  if (current) tokens.push(getTokenProperties(current));
  return tokens;
}

module.exports = { tokenize };