/**
 * Lean, animation-free versions of the seven sorting algorithms.
 *
 * Why these exist: the animated versions in sorting.js store a full copy of the
 * array for every step so the UI can replay them. That is perfect for
 * teaching, but copying arrays would distort any timing. The Race and the
 * Complexity Lab need honest numbers, so they use these versions, which do the
 * same work and only count.
 *
 * Every function takes an array and returns { comparisons, swaps }.
 * ("swaps" also means element writes for Merge Sort and Counting Sort.)
 * The counts match the animated Sorting Lab exactly.
 */

export function bubbleCount(input) {
  const a = [...input];
  const n = a.length;
  let c = 0, s = 0;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      c++;
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        s++;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return { comparisons: c, swaps: s };
}

export function selectionCount(input) {
  const a = [...input];
  const n = a.length;
  let c = 0, s = 0;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      c++;
      if (a[j] < a[min]) min = j;
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      s++;
    }
  }
  return { comparisons: c, swaps: s };
}

export function insertionCount(input) {
  const a = [...input];
  const n = a.length;
  let c = 0, s = 0;
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      c++;
      if (a[j - 1] > a[j]) {
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        s++;
        j--;
      } else break;
    }
  }
  return { comparisons: c, swaps: s };
}

export function mergeCount(input) {
  const a = [...input];
  let c = 0, w = 0;
  function sort(lo, hi) {
    if (hi - lo <= 1) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid, hi);
    const left = a.slice(lo, mid);
    const right = a.slice(mid, hi);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
      c++;
      if (left[i] <= right[j]) a[k] = left[i++];
      else a[k] = right[j++];
      w++;
      k++;
    }
    while (i < left.length) { a[k++] = left[i++]; w++; }
    while (j < right.length) { a[k++] = right[j++]; w++; }
  }
  sort(0, a.length);
  return { comparisons: c, swaps: w };
}

export function quickCount(input) {
  const a = [...input];
  let c = 0, s = 0;
  function sort(lo, hi) {
    if (lo >= hi) return;
    const pivot = a[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      c++;
      if (a[j] < pivot) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          s++;
        }
      }
    }
    [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
    s++;
    sort(lo, i);
    sort(i + 2, hi);
  }
  sort(0, a.length - 1);
  return { comparisons: c, swaps: s };
}

export function heapCount(input) {
  const a = [...input];
  const n = a.length;
  let c = 0, s = 0;
  function heapify(size, root) {
    let largest = root;
    const l = 2 * root + 1;
    const r = 2 * root + 2;
    if (l < size) {
      c++;
      if (a[l] > a[largest]) largest = l;
    }
    if (r < size) {
      c++;
      if (a[r] > a[largest]) largest = r;
    }
    if (largest !== root) {
      [a[root], a[largest]] = [a[largest], a[root]];
      s++;
      heapify(size, largest);
    }
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    s++;
    heapify(end, 0);
  }
  return { comparisons: c, swaps: s };
}

export function countingCount(input) {
  // Counting Sort never compares two elements; it writes every value once.
  return { comparisons: 0, swaps: input.length };
}

export const COUNTERS = {
  bubble: bubbleCount,
  selection: selectionCount,
  insertion: insertionCount,
  merge: mergeCount,
  quick: quickCount,
  heap: heapCount,
  counting: countingCount,
};

/** Average run time in ms. Repeats the sort several times so tiny timings are not just noise. */
export function measureTime(fn, arr) {
  const reps = Math.max(5, Math.floor(40000 / Math.max(arr.length, 1)));
  const t0 = performance.now();
  for (let r = 0; r < reps; r++) fn(arr);
  return (performance.now() - t0) / reps;
}