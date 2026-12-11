            import { bubbleSort, insertionSort, traceOf } from "../algorithms/sorting.js";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Puts the correct answer at a random position and remembers where it went. */
function withShuffledOptions(correctText, wrongTexts) {
  const options = shuffle([correctText, ...wrongTexts]);
  return { options, correct: options.indexOf(correctText) };
}

/* ------------------------- fixed concept questions ------------------------- */
const CONCEPTS = [
  { prompt: "Which of these sorting algorithms never compares two elements with each other?", right: "Counting Sort", wrong: ["Merge Sort", "Quick Sort", "Bubble Sort"], why: "Counting Sort tallies how many times each value appears and rebuilds the array from those counts, so it needs no comparisons. That is how it can beat the O(n log n) limit of comparison sorts." },
  { prompt: "What is the worst-case time complexity of Quick Sort (with the last element as pivot)?", right: "O(n²)", wrong: ["O(n log n)", "O(n)", "O(log n)"], why: "If the pivot is always the smallest or largest value (for example on already sorted data), one side of each split is empty and the work adds up to n² comparisons." },
  { prompt: "Which searching algorithm REQUIRES the data to be sorted?", right: "Binary Search", wrong: ["Linear Search", "Breadth-First Search", "Depth-First Search"], why: "Binary Search throws away half the remaining range using one comparison, which is only valid if the values are in order. Linear Search works on any order." },
  { prompt: "Roughly how many comparisons does Binary Search need, at most, to search 1,000 sorted values?", right: "About 10", wrong: ["About 500", "About 100", "About 1,000"], why: "Each step halves the range: 1000 → 500 → 250 → ... → 1. That takes about log₂(1000) ≈ 10 steps." },
  { prompt: "Which data structure follows Last In, First Out (LIFO)?", right: "Stack", wrong: ["Queue", "Linked List", "Binary Search Tree"], why: "A Stack only adds and removes at the top, so the most recently added item leaves first (think of the browser Back button)." },
  { prompt: "Which data structure follows First In, First Out (FIFO)?", right: "Queue", wrong: ["Stack", "Binary Search Tree", "Heap"], why: "A Queue adds at the rear and removes from the front, so the item that waited longest is served first, like a line of people." },
  { prompt: "Breadth-First Search uses which data structure to decide what to visit next?", right: "A queue", wrong: ["A stack", "A binary search tree", "A sorted array"], why: "A queue visits cells in the order they were discovered, which makes the search spread outward in rings and find the fewest-steps path." },
  { prompt: "What does an INORDER traversal of a Binary Search Tree produce?", right: "The values in sorted order", wrong: ["The values in reverse order", "The values level by level", "The values in insertion order"], why: "Inorder visits left subtree, then the node, then the right subtree. In a BST, left is smaller and right is larger, so the output is ascending." },
  { prompt: "Which of these pathfinding algorithms does NOT guarantee the shortest path?", right: "Depth-First Search", wrong: ["Breadth-First Search", "Dijkstra's Algorithm", "A* Search"], why: "DFS dives as deep as it can and returns the first route it finds, which can be very long. In the Graph Lab, DFS found a 117-step path where the others found 33." },
  { prompt: "What does A* use that plain Dijkstra does not?", right: "A heuristic estimate of the distance to the goal", wrong: ["A stack instead of a queue", "Random guessing", "A sorted array"], why: "A* ranks each cell by steps-so-far plus an estimate of steps-to-go, so it heads toward the goal and explores far fewer cells." },
  { prompt: "What is the best-case time of Insertion Sort?", right: "O(n), on an already sorted array", wrong: ["O(n²), always", "O(log n)", "O(n log n)"], why: "On sorted data each element is compared once and never shifted, so the total work is linear. This is why Insertion Sort shines on nearly sorted data." },
  { prompt: "How much extra memory does Merge Sort need?", right: "O(n)", wrong: ["O(1)", "O(log n)", "O(n²)"], why: "Merging needs temporary space to hold the two halves, which adds up to about n extra elements." },
  { prompt: "What does it cost to insert a new node at the HEAD of a singly linked list?", right: "O(1)", wrong: ["O(n)", "O(log n)", "O(n²)"], why: "Only two pointers change: the new node points to the old head, and HEAD points to the new node. No walking is needed." },
  { prompt: "Which sorting algorithm guarantees O(n log n) even in its worst case and sorts in place?", right: "Heap Sort", wrong: ["Quick Sort", "Bubble Sort", "Insertion Sort"], why: "Heap Sort always takes O(n log n) time and needs only O(1) extra space. Quick Sort can degrade to O(n²), and Merge Sort needs O(n) space." },
  { prompt: "In which case does a Binary Search Tree degrade to O(n) searches?", right: "When values are inserted in sorted order", wrong: ["When it has more than 10 nodes", "When it holds duplicate values", "When it is searched twice"], why: "Inserting 1, 2, 3, 4... makes every node a right child, so the tree becomes a linked list and each search walks the whole chain." },
];

function conceptQuestion(c) {
  const { options, correct } = withShuffledOptions(c.right, c.wrong);
  return { kind: "concept", tag: "Concept check", prompt: c.prompt, options, correct, explanation: c.why };
}

/* --------------- "predict the next step" questions from real runs --------------- */
function distinctArray(n) {
  return shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);
}

function predictQuestion() {
  const isBubble = Math.random() < 0.5;
  const fn = isBubble ? bubbleSort : insertionSort;
  const name = isBubble ? "Bubble Sort" : "Insertion Sort";

  for (let attempt = 0; attempt < 30; attempt++) {
    const trace = traceOf(fn, distinctArray(5));
    const candidates = [];
    for (let i = 0; i < trace.length - 1; i++) {
      const cur = trace[i];
      const next = trace[i + 1];
      const isCompare = cur.comparing.length === 2 && cur.swapping.length === 0;
      const nextIsAction = next.swapping.length > 0 || next.comparing.length === 2;
      if (isCompare && nextIsAction) candidates.push(i);
    }
    if (!candidates.length) continue;

    const i = candidates[Math.floor(Math.random() * candidates.length)];
    const [p, q] = trace[i].comparing;
    const left = trace[i].array[p];
    const right = trace[i].array[q];
    const swapped = trace[i + 1].swapping.length > 0;

    const swapText = isBubble ? "Swap the two elements" : "Swap them (shift the element one place left)";
    const keepText = isBubble ? "Leave them as they are and compare the next pair" : "Stop: this element is already in place, so pick up the next one";
    const correctText = swapped ? swapText : keepText;
    const oppositeText = swapped ? keepText : swapText;
    const distractors = shuffle(["Start over from the first element", "The array is now fully sorted", "Remove the smaller element"]).slice(0, 2);
    const { options, correct } = withShuffledOptions(correctText, [oppositeText, ...distractors]);

    return {
      kind: "predict",
      tag: "Predict the next step",
      prompt: `${name} is comparing ${left} and ${right} (highlighted). What happens next?`,
      array: trace[i].array,
      highlight: [p, q],
      options,
      correct,
      explanation: isBubble
        ? `${left} ${left > right ? ">" : "≤"} ${right}. Bubble Sort swaps two neighbours only when the left one is greater, so they ${swapped ? "are swapped" : "stay where they are"}.`
        : `${left} ${left > right ? ">" : "≤"} ${right}. Insertion Sort keeps moving an element left while the value before it is greater, so here it ${swapped ? "shifts one place left" : "stops, because it has reached its correct spot"}.`,
    };
  }
  return conceptQuestion(CONCEPTS[0]);
}

/** 10 questions: 5 generated from live algorithm runs + 5 random concept questions, shuffled. */
export function buildQuiz() {
  const concepts = shuffle(CONCEPTS).slice(0, 5).map(conceptQuestion);
  const predicts = Array.from({ length: 5 }, predictQuestion);
  return shuffle([...concepts, ...predicts]);
}   