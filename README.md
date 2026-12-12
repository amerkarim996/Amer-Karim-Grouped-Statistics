# Amer Karim - Grouped Statistics

The grouped statistics the Thanawiya maths paper asks for, as a working page: a frequency table with
classes, and from it the mean, the median class with the median estimated inside it, and the modal class
with the mode estimated inside it.

This is the table case, not the raw readings case: the numbers are counts per class, so the mean comes
from the class midpoints and the median and mode have to be interpolated. The statistics of a list of raw
readings live on a different page.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The table**: each class with its midpoint, its frequency, the running total and its share of the
  readings, which is the table the exam wants written out first.
- **The mean**: the sum of midpoint times frequency over the total, so the four classes 10-20, 20-30,
  30-40 and 40-50 with 3, 5, 8 and 4 readings give 31.5.
- **The median**: the class the middle reading falls in, found from the running total, and the median
  interpolated inside it, which is 32.5 in the same table.
- **The mode**: the tallest class, and the mode interpolated from the two neighbouring frequencies, which
  is 34.2857 there because the class below is busier than the class above. With equal neighbours on both
  sides the estimate lands in the middle of the class, and with no class below the missing neighbour
  counts as zero.
- Refusals: an empty table, a class whose end is not past its start, a frequency of zero or less, a
  frequency that is not a whole number, classes that overlap or are out of order, and a set of
  frequencies around a class that does not allow a mode to be estimated.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`. One test loads the file in a bare context with no module and asserts the global the page
calls exists.

## Files

- `lib.js` - every calculation, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/grouped-statistics.test.mjs` - the suite.

## License

MIT, Amer Karim.