const boxIntersect = require('box-intersect');

var boxes = [
  // [1, 1, 2, 2],
  // [0, -1, 3, 2],
  // [2, 1, 4, 5],
  // [0.5, 3, 1, 10],

  [0, 0, 50, 50],
  [-25, -25, 20, 20],
  [30, 30, 75, 75],
];

console.log('overlaps:', boxIntersect(boxes));
