export const searchingMeta = {
  linear: {
    key: "linear",
    label: "Linear Search",
    complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
    requiresSorted: false,
    realWorld: "Works on unsorted data; used when data isn't indexed, e.g. scanning a short unsorted list.",
    pseudocode: ["for i = 0 to n-1", "  if A[i] == target", "    return i", "return not found"],
  },
  binary: {
    key: "binary",
    label: "Binary Search",
    complexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" },
    requiresSorted: true,
    realWorld: "Used to search sorted data fast — dictionary lookups, database indexes, library functions.",
    pseudocode: [
      "lo = 0, hi = n-1",
      "while lo <= hi",
      "  mid = (lo+hi) / 2",
      "  if A[mid] == target: return mid",
      "  if A[mid] < target: lo = mid+1",
      "  else: hi = mid-1",
    ],
  },
  jump: {
    key: "jump",
    label: "Jump Search",
    complexity: { best: "O(1)", average: "O(\u221An)", worst: "O(\u221An)", space: "O(1)" },
    requiresSorted: true,
    realWorld: "A middle ground between Linear and Binary Search on sorted data; fewer comparisons than linear, simpler than binary.",
    pseudocode: [
      "step = \u221An",
      "while A[min(step,n)-1] < target",
      "  prev = step; step += \u221An",
      "for i = prev to min(step,n)-1",
      "  if A[i] == target: return i",
      "return not found",
    ],
  },
};

/** Generates a sorted array of unique values, so every search algorithm
 * above behaves predictably (no duplicate-value ambiguity). */
export function generateSearchArray(size, maxVal = 150) {
  const set = new Set();
  while (set.size < size) {
    set.add(Math.floor(Math.random() * maxVal) + 1);
  }
  return Array.from(set).sort((a, b) => a - b);
}