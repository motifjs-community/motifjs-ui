import type { Component } from '@motifx/core';
import type { DrawnTexts } from '../../parts/chart/chart-text';
import type { ChartAxis } from './chart-axis';
import type { ChartLook } from './chart-look';
import type { ChartModel, ModelPoint, ModelSlot } from './chart-model';
import type { ChartReference } from './chart-reference';

/** The texts a plot lays out, each measured in the font it is drawn in: estimates until measured, then drawn again. */
export interface PlotTexts {
    /** The labels of the axes (`.mx-chart__ticks`). */
    ticks: DrawnTexts;
    /** The labels on the marks (`.mx-chart__labels`). */
    labels: DrawnTexts;
    /** The labels of the reference lines and bands (`.mx-chart__reference-label`). */
    references: DrawnTexts;
}

/** What a plot is drawn from. */
export interface PlotInput {
    model: ChartModel;
    xAxis: ChartAxis;
    yAxis: ChartAxis;
    horizontal: boolean;
    rtl: boolean;
    width: number;
    height: number;
    look: ChartLook;
    texts: PlotTexts;
    locale: string;
    /** The part of the positions in view, once zoomed or following live data; null for all of them. */
    window?: { from: number; to: number } | null;
    references?: readonly ChartReference[];
    /** Chosen values, as `series:index`. */
    selected?: ReadonlySet<string>;
    /** The values changed: the marks move from where they were. */
    animate?: boolean;
}

/** A rectangle of the SVG. */
export interface Rect {
    left: number;
    top: number;
    width: number;
    height: number;
}

/** A class of a heat map: its values and its color. */
export interface HeatClass {
    from: number;
    to: number;
    color: string;
}

/**
 * The drawing of one family of charts in an SVG of its own: on two axes, as the parts of a whole, or around a center.
 * The chart talks to each the same way: it draws, finds what is under a place, and shows a position and a value.
 */
export interface PlotView {
    svgPart: Component<SVGSVGElement>;
    /** The group the marks are drawn in. */
    marksPart: Component<SVGGElement>;
    /** The size of the last drawing. */
    size: { width: number; height: number };
    input: PlotInput | null;
    /** What stops the marks on their way to the values drawn last; null when they stand. Only plots whose marks move have it. */
    stopMove?: (() => void) | null;
    box: Rect;
    /** The positions in the order the keyboard walks them. */
    order: ModelSlot[];
    draw(input: PlotInput): void;
    find(x: number, y: number): { slot: ModelSlot; point: ModelPoint | null } | null;
    showActive(slot: ModelSlot | null, point: ModelPoint | null, crosshair: boolean): void;
    xText(key: unknown, tick?: boolean): string;
    valueText(point: ModelPoint): string;
    /** The color of a value: its series', its part's, or its class'. */
    markOfPoint(point: ModelPoint): string;
}
