// The test document has no Worker: this one takes its messages and never answers, so code that starts a worker (the
// server of a docs example) runs in a test as a page whose worker has not answered yet. Test files that run without a
// document skip it.

class SilentWorker extends EventTarget {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onmessageerror: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: Event) => void) | null = null;

  postMessage(): void {}

  terminate(): void {}
}

if (typeof window !== 'undefined' && typeof globalThis.Worker === 'undefined') {
  Object.defineProperty(globalThis, 'Worker', { configurable: true, writable: true, value: SilentWorker });
}
