/** What a node is doing as a run goes through it: running now, done, failed, waiting for something, or passed over. */
export type DiagramNodeStatus = 'running' | 'done' | 'error' | 'waiting' | 'skipped';
