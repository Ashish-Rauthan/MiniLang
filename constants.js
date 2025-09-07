const env = {};
const stl = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
  '>': (a, b) => a > b,
  '<': (a, b) => a < b,
  '==': (a, b) => a === b,
  'print': (a) => {
    console.log(a);
    return a;
  }
};

module.exports = { env, stl };