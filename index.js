const readline = require("readline");
const { tokenize } = require("./1.lexing");
const { getAST } = require("./2.ast");
const { evaluate } = require("./3.evaluate");
const { env } = require("./constants");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "> "
});

function run(code) {
  try {
    const tokens = tokenize(code);
    const ast = getAST(tokens);
    return evaluate(ast);
  } catch (error) {
    throw new Error(`Runtime error: ${error.message}`);
  }
}

rl.prompt();
rl.on("line", (input) => {
  try {
    const result = run(input.trim());
    if (result !== undefined) {
      console.log("Result:", result);
    }
  } catch (error) {
    console.log(error.message);
  }
  rl.prompt();
}).on("close", () => {
  console.log("Exiting REPL...");
  process.exit(0);
});