import type { Component } from '@motifx/core';
import { glyph } from '../../core/glyphs';
import { onLanguage } from '../../core/on-language';
import { put } from '../../core/part-writes';
import { saveFile } from '../../core/save-text';
import { uiLocale } from '../../core/ui-locale';
import { Chip } from '../chip/Chip';
import type { ChipProps } from '../chip/chip-props';
import { safeHref } from '../markdown/safe-href';
import { entryFrame, type ChatEntry } from './chat-entry';
import type { ChatLook } from './chat-look';
import type { ChatAttachmentPart } from './chat-part';

const PICTURES = /\.(png|jpe?g|gif|webp|avif|svg|bmp|ico)$/i;

/** An image: its type says so, or without one, its name's extension. */
function isImage(file: ChatAttachmentPart): boolean {
  return file.type ? file.type.startsWith('image/') : PICTURES.test(file.name);
}

/** Where a file is saved from: its address when it is a safe one (the page's own `blob:` too), else the file itself. */
function sourceOf(file: ChatAttachmentPart): Blob | string | null {
  if (file.url) return /^blob:/i.test(file.url.trim()) ? file.url.trim() : safeHref(file.url);
  return file.file ?? null;
}

/**
 * A file as a chip: an image with its picture (read from the file while the chip lives), anything else with a file
 * glyph. `props` adds to the chip's own (`removable` in the composer). Given `target`, a click saves the file; an
 * address of another site opens there.
 */
export function attachmentChip(file: ChatAttachmentPart, props: ChipProps = {}, target?: string): Chip {
  const image = isImage(file);
  const readable = image && !!file.file && typeof URL.createObjectURL === 'function';
  const own = !file.url && readable ? URL.createObjectURL(file.file!) : null;
  const picture = image ? (file.url ?? own) : null;
  const source = target === undefined ? null : sourceOf(file);
  const chip = new Chip({ text: file.name, icon: picture ?? glyph('file'), size: 'sm', clickable: !!source, ...props });
  chip.class.add('mx-chat__file');
  if (own) chip.motif.setDisposable(() => URL.revokeObjectURL(own));
  if (source) {
    void chip.motif.on('click', () => saveFile(source, file.name, target));
    onLanguage(chip, () => {
      const said = uiLocale.text('chatDownload', { name: file.name });
      put(chip, 'aria-label', said);
      put(chip, 'title', said);
    });
  }
  return chip;
}

/** A file in the model's flow: its chip, which saves it. */
export class ChatAttachmentEntry implements ChatEntry {
  readonly row: Component<HTMLDivElement>;

  constructor(file: ChatAttachmentPart, look: ChatLook) {
    const { row, main } = entryFrame('attachment');
    this.row = row;
    main.controls.add(attachmentChip(file, {}, look.linkTarget));
  }

  append(): void {}

  update(): void {}

  drawTexts(): void {}
}
