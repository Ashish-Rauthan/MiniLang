function getAST(tokens) {
  let index = 0;

  function parseExpression() {
    if (tokens[index]?.type === "Identifier" && 
        tokens[index+1]?.type === "Assignment") {
      const identifier = tokens[index++];
      index++;
      const value = parseExpression();
      return {
        type: "Assignment",
        identifier,
        value
      };
    }
    
    return parseLogical();
  }

  function parseLogical() {
    let left = parseComparison();
    return left;
  }

  function parseComparison() {
    let left = parseAddSub();
    
    while (index < tokens.length && ['==', '>', '<'].includes(tokens[index]?.value)) {
      const operator = tokens[index++].value;
      const right = parseAddSub();
      left = {
        type: "BinaryExpression",
        operator,
        left,
        right
      };
    }
    
    return left;
  }

  function parseAddSub() {
    let left = parseMulDiv();
    
    while (index < tokens.length && ['+', '-'].includes(tokens[index]?.value)) {
      const operator = tokens[index++].value;
      const right = parseMulDiv();
      left = {
        type: "BinaryExpression",
        operator,
        left,
        right
      };
    }
    
    return left;
  }

  function parseMulDiv() {
    let left = parseTerm();
    
    while (index < tokens.length && ['*', '/'].includes(tokens[index]?.value)) {
      const operator = tokens[index++].value;
      const right = parseTerm();
      left = {
        type: "BinaryExpression",
        operator,
        left,
        right
      };
    }
    
    return left;
  }

  function parseTerm() {
    const token = tokens[index++];
    
    if (!token) return null;
    
    if (token.type === "Number" || token.type === "String") {
      return token;
    }
    
    if (token.type === "Identifier") {
      // Handle function calls
      if (tokens[index]?.value === "(") {
        index++; // skip '('
        const args = [];
        while (tokens[index] && tokens[index].value !== ")") {
          args.push(parseExpression());
          if (tokens[index]?.value === ",") {
            index++;
          }
        }
        if (tokens[index]?.value !== ")") {
          throw new Error("Expected ')'");
        }
        index++; // skip ')'
        return {
          type: "FunctionCall",
          name: token.value,
          arguments: args
        };
      }
      return token;
    }
    
    if (token.value === "(") {
      const expr = parseExpression();
      if (!tokens[index] || tokens[index++]?.value !== ")") {
        throw new Error("Expected ')'");
      }
      return expr;
    }
    
    if (token.type === "Conditional") {
      const condition = parseExpression();
      if (!tokens[index] || tokens[index++]?.type !== "Then") {
        throw new Error("Expected 'then'");
      }
      const thenExpr = parseExpression();
      let elseExpr = null;
      if (tokens[index]?.type === "Else") {
        index++;
        elseExpr = parseExpression();
      }
      return {
        type: "Conditional",
        condition,
        thenExpr,
        elseExpr
      };
    }
    
    throw new Error(`Unexpected token: ${token.value}`);
  }

  return parseExpression();
}

module.exports = { getAST };