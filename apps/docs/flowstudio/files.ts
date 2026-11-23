import { Component } from '@motifx/core';

/** A file the user chose: its name and its text. */
export interface PickedFile {
    name: string;
    text: string;
}

/** Asks for a file to open, of the types `accept` names: its name and its text, or `null` when none is chosen. */
export function pickFile(accept: string): Promise<PickedFile | null> {
    return new Promise((resolve) => {
        const input = new Component<HTMLInputElement>('input');
        const done = (file: PickedFile | null) => {
            resolve(file);
            void input.dispose();
        };
        input.attr.add({ type: 'file', accept });
        input.motif.on('change', () => {
            const file = input.element.files?.[0];
            if (!file) done(null);
            else void file.text().then((text) => done({ name: file.name, text }), () => done(null));
        });
        input.motif.on('cancel', () => done(null));
        input.attr.add({ click: true });
    });
}

/** Gives the browser a file to save: `content` (text of `type`, or a file made already) under `name`. */
export function saveFile(name: string, content: Blob | string, type = 'text/plain'): void {
    const url = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type }) : content);
    const link = new Component<HTMLAnchorElement>('a');
    link.attr.add({ href: url, download: name, click: true });
    void link.dispose();
    // The browser has the file once the click is handled.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
