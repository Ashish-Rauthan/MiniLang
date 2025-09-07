const { stl, env } = require("./constants");

function evaluate(ast) {
  if (!ast) throw new Error("Undefined AST node");

  switch(ast.type) {
    case "Number":
    case "String":
      return ast.value;
    case "Identifier":
      if (ast.value in stl) return stl[ast.value];
      if (!(ast.value in env)) throw new Error(`Undefined variable: ${ast.value}`);
      return env[ast.value];
    case "BinaryExpression":
      if (!stl[ast.operator]) throw new Error(`Unknown operator: ${ast.operator}`);
      return stl[ast.operator](evaluate(ast.left), evaluate(ast.right));
    case "Assignment":
      const value = evaluate(ast.value);
      env[ast.identifier.value] = value;
      return value;
    case "Conditional":
      const condResult = evaluate(ast.condition);
      return condResult ? 
        evaluate(ast.thenExpr) : 
        (ast.elseExpr ? evaluate(ast.elseExpr) : undefined);
    case "FunctionCall":
      const func = evaluate({ type: "Identifier", value: ast.name });
      if (typeof func !== 'function') {
        throw new Error(`${ast.name} is not a function`);
      }
      const args = ast.arguments.map(evaluate);
      if (ast.name === 'print') {
        console.log(args[0]); // Log to server console only
        return args[0]; // Return the printed value
      }
      return func(...args);
    default:
      throw new Error(`Unknown node type: ${ast.type}`);
  }
}

module.exports = { evaluate };