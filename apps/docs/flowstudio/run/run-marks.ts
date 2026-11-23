/** What a run shows on its workflow: the step it stands on, the steps and connections it passed, the one it just took. */
export interface RunMarks {
    at: string;
    passed: ReadonlySet<string>;
    followed: ReadonlySet<string>;
    flowing: string | null;
}
