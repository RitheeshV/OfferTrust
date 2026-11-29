export class Trie {
  constructor() {
    this.root = Object.create(null);
  }
  insert(value) {
    let node = this.root;
    for (const char of value.toLowerCase()) {
      node[char] ||= Object.create(null);
      node = node[char];
    }
    node.terminal = true;
  }
  hasPrefix(prefix) {
    let node = this.root;
    for (const char of prefix.toLowerCase()) {
      if (!node[char]) return false;
      node = node[char];
    }
    return true;
  }
}

export class LRUCache {
  constructor(limit = 20) {
    this.limit = limit;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return undefined;
    const value = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, value);
    return value;
  }
  set(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.limit) this.map.delete(this.map.keys().next().value);
  }
}

export class PriorityQueue {
  constructor(compare = (a, b) => a.priority - b.priority) {
    this.heap = [];
    this.compare = compare;
  }
  push(item) {
    this.heap.push(item);
    let i = this.heap.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compare(this.heap[parent], item) <= 0) break;
      this.heap[i] = this.heap[parent];
      i = parent;
    }
    this.heap[i] = item;
  }
  pop() {
    if (!this.heap.length) return undefined;
    const root = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length) {
      let i = 0;
      this.heap[0] = last;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        if (left >= this.heap.length) break;
        let smallest = left;
        if (right < this.heap.length && this.compare(this.heap[right], this.heap[left]) < 0) smallest = right;
        if (this.compare(this.heap[i], this.heap[smallest]) <= 0) break;
        [this.heap[i], this.heap[smallest]] = [this.heap[smallest], this.heap[i]];
        i = smallest;
      }
    }
    return root;
  }
}

export function mergeSort(items, compare) {
  if (items.length < 2) return [...items];
  const middle = Math.floor(items.length / 2);
  return merge(mergeSort(items.slice(0, middle), compare), mergeSort(items.slice(middle), compare), compare);
}

function merge(left, right, compare) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (compare(left[i], right[j]) <= 0) result.push(left[i++]);
    else result.push(right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}

export function binarySearch(sortedValues, target) {
  let low = 0;
  let high = sortedValues.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (sortedValues[middle] === target) return middle;
    if (sortedValues[middle] < target) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}
