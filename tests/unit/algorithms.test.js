import { describe, expect, it } from "vitest";
import { LRUCache, PriorityQueue, Trie, binarySearch, mergeSort } from "../../assets/js/algorithms.js";

describe("OfferTrust algorithms", () => {
  it("sorts records using merge sort", () => {
    expect(mergeSort([3, 1, 2], (a, b) => a - b)).toEqual([1, 2, 3]);
  });

  it("finds sorted values by binary search", () => {
    expect(binarySearch([1, 3, 5, 9], 5)).toBe(2);
    expect(binarySearch([1, 3, 5, 9], 4)).toBe(-1);
  });

  it("supports trie prefixes", () => {
    const trie = new Trie();
    trie.insert("Northstar Labs");
    expect(trie.hasPrefix("north")).toBe(true);
    expect(trie.hasPrefix("south")).toBe(false);
  });

  it("evicts least recently used cache entries", () => {
    const cache = new LRUCache(2);
    cache.set("a", 1);
    cache.set("b", 2);
    cache.get("a");
    cache.set("c", 3);
    expect(cache.get("b")).toBeUndefined();
  });

  it("returns the highest priority review first", () => {
    const queue = new PriorityQueue((a, b) => b.priority - a.priority);
    queue.push({ id: "low", priority: 10 });
    queue.push({ id: "high", priority: 90 });
    expect(queue.pop().id).toBe("high");
  });
});
