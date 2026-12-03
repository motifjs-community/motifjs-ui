import type { Component, ComponentBase } from '@motifx/core';
import { uiLocale } from '../../core/ui-locale';
import { Markdown } from '../markdown/Markdown';
import { entryFrame, type ChatEntry } from './chat-entry';
import type { ChatLook } from './chat-look';
import type { ChatChartPart } from './chat-part';

/** A text in a cell of a markdown table: its marks and its bars as they are, on one line. */
const cell = (said: string) => said.replace(/\s+/g, ' ').replace(/([\\|*_`[\]<>#~])/g, '\\$1');

/**
 * A chart in the model's flow: what the chat's `chartRenderer` draws, or without one, its values as a table, a row per
 * category and a column per series. A part drawn again (`reply.redraw(part)`) is drawn anew.
 */
export class ChatChartEntry implements ChatEntry {
  readonly row: Component<HTMLDivElement>;
  private readonly main: Component<HTMLDivElement>;
  private view: ComponentBase | null = null;

  constructor(private readonly part: ChatChartPart, private readonly look: ChatLook, live: boolean) {
    const { row, main } = entryFrame('chart');
    this.row = row;
    this.main = main;
    this.draw(live);
  }

  append(): void {}

  update(): void {
    this.draw(false);
  }

  /** The table writes its numbers in the kit language. */
  drawTexts(): void {
    if (!this.look.chartRenderer) this.draw(false);
  }

  private draw(live: boolean): void {
    void this.view?.dispose();
    const renderer = this.look.chartRenderer;
    if (renderer) {
      this.view = renderer.render(this.part, live);
    } else {
      const table = new Markdown({ text: this.table() });
      table.class.add('mx-chat__chart-table');
      this.view = table;
    }
    this.main.controls.add(this.view);
  }

  /** The values as a markdown table, under the title and the subtitle. */
  private table(): string {
    const p = this.part;
    const number = new Intl.NumberFormat(uiLocale.locale, p.format);
    const lines: string[] = [];
    if (p.title) lines.push(`**${cell(p.title)}**`, '');
    if (p.subtitle) lines.push(cell(p.subtitle), '');
    lines.push(`| | ${p.series.map((s) => cell(s.name)).join(' | ')} |`, `|:--|${p.series.map(() => '--:').join('|')}|`);
    p.categories.forEach((category, i) => {
      const values = p.series.map((s) => {
        const value = s.values[i];
        return typeof value === 'number' ? number.format(value) : '';
      });
      lines.push(`| ${cell(category)} | ${values.join(' | ')} |`);
    });
    return lines.join('\n');
  }
}
