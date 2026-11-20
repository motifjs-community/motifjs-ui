import { Component, FromService } from '@motifx/core';
import { Toolbar } from '@motifx-community/ui';
import { MailOpenIcon } from '../icons';
import { MailModel } from '../model/MailModel';
import { ComposeDesk } from './ComposeDesk';
import { MessageView } from './MessageView';

/**
 * The reading pane: a toolbar of the mail commands that stays (commands can be added to it from the ribbon's menu of
 * the right button), and the message chosen, made again for each message.
 */
export class ReadingPane extends Component<HTMLElement> {
    private readonly model = FromService(MailModel)!;
    private readonly desk = FromService(ComposeDesk)!;

    constructor() {
        super('section');
    }

    override onConfigured(): void {
        this.class.add('ml-reading');
        this.attr.add({ 'aria-label': 'Reading pane' });
    }

    override view() {
        const model = this.model;
        const desk = this.desk;
        return (
            <>
                <Toolbar
                    class="ml-reading-tools"
                    label="Message"
                    size="sm"
                    customizable
                    acceptCommands
                    customization={model.readingTools}
                    onCustomized={e => (model.readingTools = e.customization)}
                    items={[
                        { key: 'reply', command: 'mail-reply' },
                        { key: 'reply-all', command: 'mail-reply-all' },
                        { key: 'forward', command: 'mail-forward' },
                        { key: 'sep', type: 'separator' },
                        { key: 'delete', command: 'mail-delete' },
                        { key: 'archive', command: 'mail-archive' },
                        { key: 'flag', type: 'toggle', command: 'mail-flag' }
                    ]}
                    x-wait={() => !model.selected}
                />
                <div class="ml-reading-empty" x-wait={() => !!model.selected}>
                    <MailOpenIcon />
                    <strong>Select a message to read it</strong>
                    <span class="ml-quiet">Nothing is selected in this folder.</span>
                </div>
                {model.selected && <MessageView message={model.selected} model={model} desk={desk} />}
            </>
        );
    }
}
