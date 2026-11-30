// ─────────────────────────────────────────────────────────────────────────
// ALGEBRA PRACTICE: 19 calculator-free questions
// ─────────────────────────────────────────────────────────────────────────
//
// type "expression": answer is typed maths, e.g. "(y - 5)/3". Any equivalent
//   expression is accepted. `subject` shows "x =" before the box and rejects
//   answers that still contain that letter. `form: "expanded"` also requires
//   brackets multiplied out and like terms collected.
// type "number" / "twonumber" / "choice": as the names suggest.
//
// `text`, `hint`, `explanation` and `displayAnswer` may contain HTML.
// `answerText` is the plain-text answer used in the results email.

const frac = (num, den) => `<span class="frac"><span class="num">${num}</span><span class="denom">${den}</span></span>`;

const rearrange = ({ subject, formula, ...rest }) => ({
  sec: "A", marks: 2, type: "expression", subject,
  text: `Make <i>${subject}</i> the subject of the formula\n\n<b>${formula}</b>`,
  ...rest,
});

const expand = (sec, verb, source, answer, display, rest) => ({
  sec, marks: 2, type: "expression", form: "expanded", source,
  text: `${verb}\n\n<b>${source.replace(/-/g, "−")}</b>`,
  answer, answerText: display, displayAnswer: display, ...rest,
});

export const questions = [

  // ── A. Changing the subject ─────────────────────────────────────────────
  rearrange({
    id: "A1", marks: 1, subject: "x", formula: "y = x − 4", check: ["y", "x - 4"],
    answer: "y + 4", answerText: "x = y + 4", displayAnswer: "x = y + 4",
    hint: "4 is being subtracted from x. What is the opposite of subtracting 4?",
    explanation: "Add 4 to both sides:\ny + 4 = x\nx = y + 4",
  }),
  rearrange({
    id: "A2", subject: "x", formula: "y = 3x + 5", check: ["y", "3x + 5"],
    answer: "(y - 5)/3", answerText: "x = (y - 5)/3", displayAnswer: `x = ${frac("y − 5", "3")}`,
    hint: "Remove the + 5 first, then undo the × 3. Use brackets when you type: (… )/…",
    explanation: `Subtract 5: y − 5 = 3x\nDivide by 3: x = ${frac("y − 5", "3")}`,
  }),
  rearrange({
    id: "A3", subject: "x", formula: `${frac("x", "n")} + 2 = w`, check: ["x/n + 2", "w"],
    answer: "n(w - 2)", answerText: "x = n(w - 2)", displayAnswer: "x = n(w − 2)",
    hint: "Subtract 2 from both sides, then multiply the whole side by n.",
    explanation: `Subtract 2: ${frac("x", "n")} = w − 2\nMultiply by n: x = n(w − 2)`,
  }),
  rearrange({
    id: "A4", subject: "r", formula: "A = πr²   (r is positive)", check: ["A", "pi r^2"],
    answer: "√(A/π)", answerText: "r = sqrt(A/pi)", displayAnswer: `r = √(${frac("A", "π")})`,
    hint: "Divide by π first. Then undo the square.",
    explanation: `Divide by π: ${frac("A", "π")} = r²\nSquare root: r = √(${frac("A", "π")})`,
  }),

  // ── B. Expanding brackets ───────────────────────────────────────────────
  expand("B", "Expand", "3(2a + 4)", "6a + 12", "6a + 12", {
    id: "B1", marks: 1,
    hint: "Multiply 3 by every term inside the bracket.",
    explanation: "3 × 2a = 6a\n3 × 4 = 12\nAnswer: 6a + 12",
  }),
  expand("B", "Expand", "6a(4 + 3a)", "24a + 18a^2", "24a + 18a²", {
    id: "B2",
    hint: "a × a = a². Use the x² button to type a squared.",
    explanation: "6a × 4 = 24a\n6a × 3a = 18a²\nAnswer: 24a + 18a²",
  }),
  expand("B", "Expand and simplify", "2d + 4(3d + 2)", "14d + 8", "14d + 8", {
    id: "B3",
    hint: "Expand the bracket first. Then collect the d terms.",
    explanation: "2d + 12d + 8\n= 14d + 8",
  }),
  expand("B", "Expand and simplify", "7b - 4(6 - 3b)", "19b - 24", "19b − 24", {
    id: "B4",
    hint: "Multiply both terms by −4. A negative times a negative is positive.",
    explanation: "−4 × 6 = −24\n−4 × −3b = +12b\n7b − 24 + 12b = 19b − 24",
  }),

  // ── C. Double brackets ──────────────────────────────────────────────────
  expand("C", "Expand and simplify", "(x + 3)(x + 2)", "x^2 + 5x + 6", "x² + 5x + 6", {
    id: "C1",
    hint: "Multiply each term in the first bracket by each term in the second: 4 multiplications.",
    explanation: "x² + 2x + 3x + 6\n= x² + 5x + 6",
  }),
  expand("C", "Expand and simplify", "(2y + 3)(y + 4)", "2y^2 + 11y + 12", "2y² + 11y + 12", {
    id: "C2",
    hint: "2y × y = 2y². Then collect the y terms.",
    explanation: "2y² + 8y + 3y + 12\n= 2y² + 11y + 12",
  }),
  expand("C", "Expand and simplify", "(x + 5)(x - 2)", "x^2 + 3x - 10", "x² + 3x − 10", {
    id: "C3",
    hint: "Keep the sign with each number. Positive × negative = negative.",
    explanation: "x² − 2x + 5x − 10\n= x² + 3x − 10",
  }),
  expand("C", "Expand and simplify", "(x - 3)(x - 5)", "x^2 - 8x + 15", "x² − 8x + 15", {
    id: "C4",
    hint: "Negative × negative = positive.",
    explanation: "x² − 5x − 3x + 15\n= x² − 8x + 15",
  }),

  // ── D. Using formulae ───────────────────────────────────────────────────
  {
    id: "D1", sec: "D", marks: 2, type: "number", label: "v =",
    text: "Use the formula <b>v = u + at</b>\n\nFind <i>v</i> when <i>u</i> = 20, <i>a</i> = −3 and <i>t</i> = 4.",
    answer: 8, answerText: "8", displayAnswer: "v = 8",
    hint: "at means a × t. Multiply before you add.",
    explanation: "v = 20 + (−3) × 4\nv = 20 − 12\nv = 8",
  },
  {
    id: "D2", sec: "D", marks: 3, type: "number", label: "i =",
    text: "Use the formula <b>E = Ri²</b>\n\nFind <i>i</i> when <i>E</i> = 100 and <i>R</i> = 4. (<i>i</i> is positive.)",
    answer: 5, answerText: "5", displayAnswer: "i = 5",
    hint: "Make i the subject first: divide by R, then square root.",
    explanation: "i² = E ÷ R = 100 ÷ 4 = 25\ni = √25 = 5",
  },
  {
    id: "D3", sec: "D", marks: 1, type: "choice",
    text: "A window cleaner uses the formula <b>C = 2W + 5</b>\nC is the cost in £ and W is the number of windows.\n\nA customer is charged £24. Why <b>must</b> this be incorrect?",
    options: [
      "£24 is not enough to clean any windows.",
      "It gives W = 9.5, and the number of windows must be a whole number.",
      "The cost must always be a multiple of 5.",
      "It gives W = 53, which is too many windows.",
    ],
    answer: "It gives W = 9.5, and the number of windows must be a whole number.",
    answerText: "W = 9.5 is not a whole number",
    displayAnswer: "W = 9.5 is not a whole number",
    hint: "Put C = 24 into the formula and find W.",
    explanation: "24 = 2W + 5\n2W = 19\nW = 9.5\nYou cannot clean 9.5 windows.",
  },

  // ── E. Worded problems ──────────────────────────────────────────────────
  {
    id: "E1", sec: "E", marks: 3, type: "twonumber",
    labels: ["x =", "Length of the rectangle"], suffixes: ["", "cm"],
    text: "A rectangle has length <b>(x + 3) cm</b> and width <b>5 cm</b>.\nIts area is <b>40 cm²</b>.\n\nFind <i>x</i> and the length.",
    diagram: { kind: "rectangle", top: "(x + 3) cm", side: "5 cm", inside: "40 cm²" },
    answer: [5, 8], answerText: "x = 5, length 8 cm", displayAnswer: "x = 5, length = 8 cm",
    hint: "Area of a rectangle = length × width.",
    explanation: "5(x + 3) = 40\n5x + 15 = 40\n5x = 25, so x = 5\nLength = 5 + 3 = 8 cm",
  },
  {
    id: "E2", sec: "E", marks: 3, type: "twonumber",
    labels: ["x =", "Length of the rectangle"], suffixes: ["", "cm"],
    text: "A rectangle has length <b>(2x + 1) cm</b> and width <b>x cm</b>.\nIts perimeter is <b>32 cm</b>.\n\nFind <i>x</i> and the length.",
    diagram: { kind: "rectangle", top: "(2x + 1) cm", side: "x cm" },
    answer: [5, 11], answerText: "x = 5, length 11 cm", displayAnswer: "x = 5, length = 11 cm",
    hint: "The perimeter is the distance all the way round: add all four sides.",
    explanation: "2(2x + 1) + 2x = 32\n6x + 2 = 32\n6x = 30, so x = 5\nLength = 2 × 5 + 1 = 11 cm",
  },
  {
    id: "E3", sec: "E", marks: 3, type: "twonumber",
    labels: ["x =", "Largest angle"], suffixes: ["°", "°"],
    text: "The angles in a triangle are <b>x°</b>, <b>2x°</b> and <b>60°</b>.\n\nFind <i>x</i> and the largest angle.",
    diagram: { kind: "triangle", angles: [40, 80, 60], labels: ["x°", "2x°", "60°"] },
    answer: [40, 80], answerText: "x = 40, largest 80", displayAnswer: "x = 40°, largest angle = 80°",
    hint: "The angles in a triangle add up to 180°.",
    explanation: "x + 2x + 60 = 180\n3x = 120, so x = 40\nAngles: 40°, 80°, 60°. The largest is 80°.",
  },
  {
    id: "E4", sec: "E", marks: 3, type: "twonumber",
    labels: ["x =", "Largest angle"], suffixes: ["°", "°"],
    text: "Four angles meet at a point: <b>x°</b>, <b>2x°</b>, <b>(x + 20)°</b> and <b>100°</b>.\n\nFind <i>x</i> and the largest angle.",
    diagram: { kind: "point", angles: [60, 120, 80, 100], labels: ["x°", "2x°", "(x+20)°", "100°"] },
    answer: [60, 120], answerText: "x = 60, largest 120", displayAnswer: "x = 60°, largest angle = 120°",
    hint: "The angles around a point add up to 360°.",
    explanation: "x + 2x + (x + 20) + 100 = 360\n4x + 120 = 360\n4x = 240, so x = 60\nAngles: 60°, 120°, 80°, 100°. The largest is 120°.",
  },
];

export default questions;
