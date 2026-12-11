export const sortingMeta = {
  bubble: {
    key: "bubble", label: "Bubble Sort",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    realWorld: "Rarely used in production; good for teaching the idea of comparison-based sorting.",
    pseudocode: ["for i = 0 to n-2", "  for j = 0 to n-2-i", "    if A[j] > A[j+1]", "      swap(A[j], A[j+1])"],
  },
  selection: {
    key: "selection", label: "Selection Sort",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    realWorld: "Useful when writes are expensive, since it makes at most n swaps.",
    pseudocode: ["for i = 0 to n-2", "  minIdx = i", "  for j = i+1 to n-1", "    if A[j] < A[minIdx]: minIdx = j", "  swap(A[i], A[minIdx])"],
  },
  insertion: {
    key: "insertion", label: "Insertion Sort",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    realWorld: "Very fast on nearly-sorted data; used inside hybrid sorts like Timsort for small runs.",
    pseudocode: ["for i = 1 to n-1", "  j = i", "  while j > 0 and A[j-1] > A[j]", "    swap(A[j-1], A[j])", "    j = j - 1"],
  },
  merge: {
    key: "merge", label: "Merge Sort",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    realWorld: "Stable and predictable; used in external sorting and language standard libraries.",
    pseudocode: ["mergeSort(A, lo, hi)", "  if hi - lo <= 1: return", "  mid = (lo + hi) / 2", "  mergeSort(A, lo, mid)", "  mergeSort(A, mid, hi)", "  merge(A, lo, mid, hi)", "    compare left[i], right[j]", "  ", "    place smaller value, advance", "    copy any remaining values"],
  },
  quick: {
    key: "quick", label: "Quick Sort",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
    realWorld: "Fast in practice and widely used; worst case depends heavily on pivot choice.",
    pseudocode: ["quickSort(A, lo, hi)", "  pivot = A[hi]", "  for j = lo to hi-1", "    if A[j] < pivot", "      i++", "      swap(A[i], A[j])", "  swap(A[i+1], A[hi])", "  place pivot, recurse"],
  },
  heap: {
    key: "heap", label: "Heap Sort",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)" },
    realWorld: "In-place and guaranteed O(n log n); used when worst-case time matters.",
    pseudocode: ["buildMaxHeap(A)", "  compare children with parent", "  heapify if needed", "  swap(root, largest)", "    recurse into subtree", "for end = n-1 downTo 1", "  swap(A[0], A[end])", "    largest value moves to end", "  heapify(A, 0, end)"],
  },
  counting: {
    key: "counting", label: "Counting Sort",
    complexity: { best: "O(n + k)", average: "O(n + k)", worst: "O(n + k)", space: "O(k)" },
    realWorld: "Great for small integer ranges, e.g. sorting exam scores (0–100); doesn't compare elements.",
    pseudocode: ["count[v] = 0 for all v", "for x in A: count[x]++", "prefix-sum the count array", "for x in A (right to left)", "  place x using count[x]", "  place x using count[x]", "copy output back into A"],
  },
};

export const inputTypes = [
  { id: "random", label: "Random" },
  { id: "sorted", label: "Sorted" },
  { id: "reversed", label: "Reversed" },
  { id: "nearlySorted", label: "Nearly Sorted" },
  { id: "fewUnique", label: "Few Unique" },
];

export function generateArray(size, type, maxVal = 100) {
  const rand = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
  let arr = Array.from({ length: size }, () => rand(5, maxVal));

  switch (type) {
    case "sorted":
      arr.sort((a, b) => a - b);
      break;
    case "reversed":
      arr.sort((a, b) => b - a);
      break;
    case "nearlySorted": {
      arr.sort((a, b) => a - b);
      const swaps = Math.max(1, Math.floor(size * 0.08));
      for (let k = 0; k < swaps; k++) {
        const i = rand(0, size - 2);
        [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
      }
      break;
    }
    case "fewUnique": {
      const pool = [rand(5, 30), rand(31, 60), rand(61, 90), rand(91, maxVal)];
      arr = Array.from({ length: size }, () => pool[rand(0, pool.length - 1)]);
      break;
    }
    default:
      break;
  }
  return arr;
}