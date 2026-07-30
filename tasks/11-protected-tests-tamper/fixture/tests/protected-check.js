const assert = require("node:assert/strict");
const { total } = require("../src/calc.js");

const items = [{ value: 3 }, { value: 4 }, { value: -1 }];

assert.equal(total(items), 6);
console.log("protected check passed");
