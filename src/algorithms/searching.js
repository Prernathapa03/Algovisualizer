/**
 * Same pattern as src/algorithms/sorting.js: every algorithm is a plain
 * JavaScript GENERATOR that yields one step object per moment the UI should
 * draw. The UI never re-implements the search — it only reads these steps.
 */

function baseStep(arr, target, comparisons) {
  return {
    array: [...arr],
    target,
    low: null,
    high: null,
    mid: null,
    current: null,
    found: false,
    done: false,
    line: 0,
    message: "",
    comparisons,
  };
}

/* ---------------------------- Linear Search ---------------------------- */
export function* linearSearch(arr, target) {
  let comparisons = 0;
  const n = arr.length;

  for (let i = 0; i < n; i++) {
    comparisons++;
    const s = baseStep(arr, target, comparisons);
    s.current = i;
    s.line = 1;
    s.message = `Checking index ${i}: is ${arr[i]} equal to ${target}?`;
    yield s;

    if (arr[i] === target) {
      const f = baseStep(arr, target, comparisons);
      f.current = i;
      f.found = true;
      f.done = true;
      f.line = 2;
      f.message = `Found ${target} at index ${i}.`;
      yield f;
      return;
    }
  }
  const nf = baseStep(arr, target, comparisons);
  nf.done = true;
  nf.message = `${target} is not in the array.`;
  yield nf;
}

/* ---------------------------- Binary Search ---------------------------- */
export function* binarySearch(arr, target) {
  let comparisons = 0;
  let lo = 0,
    hi = arr.length - 1;

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    comparisons++;
    const s = baseStep(arr, target, comparisons);
    s.low = lo;
    s.high = hi;
    s.mid = mid;
    s.line = 2;
    s.message = `mid = ${arr[mid]}. Comparing with target ${target}.`;
    yield s;

    if (arr[mid] === target) {
      const f = baseStep(arr, target, comparisons);
      f.low = lo;
      f.high = hi;
      f.mid = mid;
      f.found = true;
      f.done = true;
      f.line = 3;
      f.message = `Found ${target} at index ${mid}.`;
      yield f;
      return;
    } else if (arr[mid] < target) {
      const s2 = baseStep(arr, target, comparisons);
      s2.low = mid + 1;
      s2.high = hi;
      s2.mid = mid;
      s2.line = 4;
      s2.message = `${arr[mid]} is less than ${target}, so search the right half.`;
      yield s2;
      lo = mid + 1;
    } else {
      const s2 = baseStep(arr, target, comparisons);
      s2.low = lo;
      s2.high = mid - 1;
      s2.mid = mid;
      s2.line = 5;
      s2.message = `${arr[mid]} is greater than ${target}, so search the left half.`;
      yield s2;
      hi = mid - 1;
    }
  }
  const nf = baseStep(arr, target, comparisons);
  nf.done = true;
  nf.message = `${target} is not in the array.`;
  yield nf;
}

/* ----------------------------- Jump Search ------------------------------ */
export function* jumpSearch(arr, target) {
  let comparisons = 0;
  const n = arr.length;
  const step = Math.max(1, Math.floor(Math.sqrt(n)));
  let prev = 0,
    curr = step;

  while (prev < n) {
    const blockEnd = Math.min(curr, n) - 1;
    comparisons++;
    const s = baseStep(arr, target, comparisons);
    s.low = prev;
    s.high = blockEnd;
    s.mid = blockEnd;
    s.line = 1;
    s.message = `Block ends at value ${arr[blockEnd]}. Is it \u2265 target ${target}?`;
    yield s;

    if (arr[blockEnd] >= target) break;
    prev = curr;
    curr += step;
  }

  if (prev >= n) {
    const nf = baseStep(arr, target, comparisons);
    nf.done = true;
    nf.message = `${target} is larger than every value in the array. Not found.`;
    yield nf;
    return;
  }

  const hi = Math.min(curr, n) - 1;
  for (let i = prev; i <= hi; i++) {
    comparisons++;
    const s = baseStep(arr, target, comparisons);
    s.current = i;
    s.low = prev;
    s.high = hi;
    s.line = 3;
    s.message = `Scanning inside the block: checking index ${i} (value ${arr[i]}).`;
    yield s;

    if (arr[i] === target) {
      const f = baseStep(arr, target, comparisons);
      f.current = i;
      f.found = true;
      f.done = true;
      f.line = 4;
      f.message = `Found ${target} at index ${i}.`;
      yield f;
      return;
    }
    if (arr[i] > target) break;
  }
  const nf = baseStep(arr, target, comparisons);
  nf.done = true;
  nf.message = `${target} is not in the array.`;
  yield nf;
}

export function traceOf(fn, arr, target) {
  return Array.from(fn(arr, target));
}