// money with 2 decimals (44.9 * 3 gives 134.70000000000002 in JavaScript)
function round2(value) {
  return Math.round(value * 100) / 100;
}

module.exports = { round2 };
