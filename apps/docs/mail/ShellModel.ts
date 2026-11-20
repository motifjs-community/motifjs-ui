import { createSignal, reactive, useNavigation } from '@motifx/core';
import { toast } from '@motifx-community/ui';
import type { ScreenInfo } from './screen-info';

/**
 * What the frame shows for the screen of the moment: the screen puts its ribbon tabs, its search and its status here
 * when it opens. The tabs are kept as they are given (a signal, not a deep reactive copy): the ribbon reads them. It
 * also keeps what can be undone, for the quick command and the toasts.
 */
export class ShellModel {
    readonly screen = createSignal<ScreenInfo | null>(null);
    readonly state = reactive({ tab: 'home' as string | number | null, undoText: '' });
    undos: { text: string; run: () => void }[] = [];
    intent: string | null = null;

    show(info: ScreenInfo): void {
        this.screen.value = info;
    }

    /** Opens another part of the app with something for it to do when it opens, such as `'new'`. */
    open(path: string, intent: string | null = null): void {
        this.intent = intent;
        void useNavigation().navigate(path);
    }

    /** What the screen opening was asked to do, once. */
    takeIntent(): string | null {
        const intent = this.intent;
        this.intent = null;
        return intent;
    }

    get query(): string {
        return this.screen.value?.query() ?? '';
    }
    set query(text: string) {
        this.screen.value?.search(text);
    }

    /** Tells what was done, with Undo in the toast and in the quick commands. */
    done(text: string, undo: (() => void) | null = null): void {
        if (!undo) {
            toast.info(text);
            return;
        }
        const entry = { text, run: undo };
        this.undos.push(entry);
        this.state.undoText = text;
        toast.info(text, { action: { text: 'Undo', click: () => this.undo(entry) } });
    }

    undo(entry = this.undos[this.undos.length - 1]): void {
        if (!entry) return;
        this.undos.splice(this.undos.indexOf(entry), 1);
        entry.run();
        this.state.undoText = this.undos[this.undos.length - 1]?.text ?? '';
    }
}
