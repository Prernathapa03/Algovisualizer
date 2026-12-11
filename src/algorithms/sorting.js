function baseStep(arr, comparisons, swaps, sortedIdx) {
  return {
    array: [...arr],
    comparing: [],
    swapping: [],
    pivot: null,
    sortedIdx: [...sortedIdx],
    line: 0,
    message: "",
    comparisons,
    swaps,
  };
}

/* ---------------------------- Bubble Sort ---------------------------- */
export function* bubbleSort(input) {
  const arr = [...input];
  const n = arr.length;
  const sortedIdx = [];
  let comparisons = 0, swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let swappedAny = false;
    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++;
      const s = baseStep(arr, comparisons, swaps, sortedIdx);
      s.comparing = [j, j + 1];
      s.line = 2;
      s.message = `Comparing ${arr[j]} and ${arr[j + 1]}.`;
      yield s;

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swappedAny = true;
        const s2 = baseStep(arr, comparisons, swaps, sortedIdx);
        s2.swapping = [j, j + 1];
        s2.line = 3;
        s2.message = `${arr[j + 1]} was greater, so it moved right of ${arr[j]}.`;
        yield s2;
      }
    }
    sortedIdx.push(n - 1 - i);
    if (!swappedAny) break;
  }
  for (let k = 0; k < n; k++) if (!sortedIdx.includes(k)) sortedIdx.push(k);
  const done = baseStep(arr, comparisons, swaps, sortedIdx);
  done.line = 0;
  done.message = "Array is fully sorted.";
  yield done;
}

/* --------------------------- Selection Sort --------------------------- */
export function* selectionSort(input) {
  const arr = [...input];
  const n = arr.length;
  const sortedIdx = [];
  let comparisons = 0, swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      const s = baseStep(arr, comparisons, swaps, sortedIdx);
      s.comparing = [minIdx, j];
      s.line = 3;
      s.message = `Is ${arr[j]} smaller than current minimum ${arr[minIdx]}?`;
      yield s;
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
      const s2 = baseStep(arr, comparisons, swaps, sortedIdx);
      s2.swapping = [i, minIdx];
      s2.line = 5;
      s2.message = `Smallest remaining value moves to position ${i}.`;
      yield s2;
    }
    sortedIdx.push(i);
  }
  sortedIdx.push(n - 1);
  const done = baseStep(arr, comparisons, swaps, sortedIdx);
  done.message = "Array is fully sorted.";
  yield done;
}

/* --------------------------- Insertion Sort --------------------------- */
export function* insertionSort(input) {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0, swaps = 0;
  const sortedIdx = [0];

  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      const s = baseStep(arr, comparisons, swaps, sortedIdx);
      s.comparing = [j - 1, j];
      s.line = 3;
      s.message = `Comparing ${arr[j - 1]} and ${arr[j]}.`;
      yield s;
      if (arr[j - 1] > arr[j]) {
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        swaps++;
        const s2 = baseStep(arr, comparisons, swaps, sortedIdx);
        s2.swapping = [j - 1, j];
        s2.line = 4;
        s2.message = `${arr[j]} is shifted right to make room.`;
        yield s2;
        j--;
      } else break;
    }
    sortedIdx.push(i);
    sortedIdx.sort((a, b) => a - b);
  }
  const done = baseStep(arr, comparisons, swaps, sortedIdx);
  done.message = "Array is fully sorted.";
  yield done;
}

/* ----------------------------- Merge Sort ----------------------------- */
export function mergeSort(input) {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0, writes = 0;
  const steps = [];
  const sortedIdx = [];

  function push(partial) {
    const s = baseStep(arr, comparisons, writes, sortedIdx);
    Object.assign(s, partial);
    steps.push(s);
  }

  function sort(lo, hi) {
    if (hi - lo <= 1) return;
    const mid = Math.floor((lo + hi) / 2);
    sort(lo, mid);
    sort(mid, hi);
    merge(lo, mid, hi);
  }

  function merge(lo, mid, hi) {
    const left = arr.slice(lo, mid);
    const right = arr.slice(mid, hi);
    let i = 0, j = 0, k = lo;
    while (i < left.length && j < right.length) {
      comparisons++;
      push({ comparing: [lo + i, mid + j], line: 6, message: `Comparing ${left[i]} and ${right[j]} while merging.` });
      if (left[i] <= right[j]) { arr[k] = left[i++]; } else { arr[k] = right[j++]; }
      writes++;
      push({ swapping: [k], line: 8, message: `Placing ${arr[k]} into position ${k}.` });
      k++;
    }
    while (i < left.length) {
      arr[k] = left[i++]; writes++;
      push({ swapping: [k], line: 9, message: `Copying remaining ${arr[k]} from the left half.` });
      k++;
    }
    while (j < right.length) {
      arr[k] = right[j++]; writes++;
      push({ swapping: [k], line: 9, message: `Copying remaining ${arr[k]} from the right half.` });
      k++;
    }
    if (hi - lo === n) for (let x = lo; x < hi; x++) sortedIdx.push(x);
  }

  sort(0, n);
  for (let k = 0; k < n; k++) if (!sortedIdx.includes(k)) sortedIdx.push(k);
  push({ message: "Array is fully sorted.", sortedIdx: [...sortedIdx] });
  return steps;
}

/* ----------------------------- Quick Sort ------------------------------ */
export function quickSort(input) {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0, swaps = 0;
  const steps = [];
  const sortedIdx = [];

  function push(partial) {
    const s = baseStep(arr, comparisons, swaps, sortedIdx);
    Object.assign(s, partial);
    steps.push(s);
  }

  function sort(lo, hi) {
    if (lo >= hi) {
      if (lo === hi) sortedIdx.push(lo);
      return;
    }
    const pivotVal = arr[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      comparisons++;
      push({ comparing: [j, hi], pivot: hi, line: 3, message: `Is ${arr[j]} less than pivot ${pivotVal}?` });
      if (arr[j] < pivotVal) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          push({ swapping: [i, j], pivot: hi, line: 5, message: `${arr[i]} belongs left of the pivot.` });
        }
      }
    }
    [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
    swaps++;
    sortedIdx.push(i + 1);
    push({ swapping: [i + 1, hi], line: 7, message: `Pivot ${pivotVal} is now in its final position.` });
    sort(lo, i);
    sort(i + 2, hi);
  }

  sort(0, n - 1);
  for (let k = 0; k < n; k++) if (!sortedIdx.includes(k)) sortedIdx.push(k);
  push({ message: "Array is fully sorted.", sortedIdx: [...sortedIdx] });
  return steps;
}

/* ------------------------------ Heap Sort ------------------------------ */
export function heapSort(input) {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0, swaps = 0;
  const steps = [];
  const sortedIdx = [];

  function push(partial) {
    const s = baseStep(arr, comparisons, swaps, sortedIdx);
    Object.assign(s, partial);
    steps.push(s);
  }

  function heapify(size, root) {
    let largest = root;
    const l = 2 * root + 1;
    const r = 2 * root + 2;
    if (l < size) {
      comparisons++;
      push({ comparing: [l, largest], line: 2, message: `Comparing child ${arr[l]} with ${arr[largest]}.` });
      if (arr[l] > arr[largest]) largest = l;
    }
    if (r < size) {
      comparisons++;
      push({ comparing: [r, largest], line: 2, message: `Comparing child ${arr[r]} with ${arr[largest]}.` });
      if (arr[r] > arr[largest]) largest = r;
    }
    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      push({ swapping: [root, largest], line: 4, message: `${arr[root]} sinks down, ${arr[largest]} rises up.` });
      heapify(size, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  push({ line: 0, message: "Max-heap built from the array." });

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    sortedIdx.push(end);
    push({ swapping: [0, end], sortedIdx: [...sortedIdx], line: 7, message: `Largest remaining value ${arr[end]} moves to the end.` });
    heapify(end, 0);
  }
  sortedIdx.push(0);
  for (let k = 0; k < n; k++) if (!sortedIdx.includes(k)) sortedIdx.push(k);
  push({ message: "Array is fully sorted.", sortedIdx: [...sortedIdx] });
  return steps;
}

/* ---------------------------- Counting Sort ---------------------------- */
export function countingSort(input) {
  const arr = [...input];
  const n = arr.length;
  let comparisons = 0, writes = 0;
  const steps = [];
  const sortedIdx = [];

  function push(partial) {
    const s = baseStep(arr, comparisons, writes, sortedIdx);
    Object.assign(s, partial);
    steps.push(s);
  }

  const max = Math.max(...arr);
  const count = new Array(max + 1).fill(0);
  for (const v of arr) {
    count[v]++;
    push({ line: 2, message: `Counting occurrences of ${v}.` });
  }
  for (let i = 1; i <= max; i++) count[i] += count[i - 1];

  const output = new Array(n);
  for (let i = n - 1; i >= 0; i--) {
    const v = arr[i];
    const pos = count[v] - 1;
    output[pos] = v;
    count[v]--;
    writes++;
  }
  for (let i = 0; i < n; i++) {
    arr[i] = output[i];
    sortedIdx.push(i);
    push({ swapping: [i], sortedIdx: [...sortedIdx], line: 6, message: `Placing ${arr[i]} using the frequency table.` });
  }
  push({ message: "Array is fully sorted. (No direct comparisons needed.)", sortedIdx: [...sortedIdx] });
  return steps;
}

export function traceOf(fn, arr) {
  if (fn.constructor.name === "GeneratorFunction") return Array.from(fn(arr));
  return fn(arr);
}