/**
 * The studio's own outline icons, drawn from paths in a 24 by 24 box, for what the kit's glyphs do not draw (a paste,
 * a redo, a workflow). Each is a function, so every place that shows one builds its own: the ribbon, its "more" menu
 * and the menus. Their size comes from where they stand.
 */
function icon(d: string) {
    return () => (
        <svg class="fs-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d={d} fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    );
}

/** A glyph of the kit, drawn by the design language in use, for the controls that take an icon rather than a glyph name. */
export function glyphIcon(name: string) {
    return () => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;
}

export const PasteIcon = icon('M9 4.5h6v3H9zM9 6H5.5v14h13V6H15');
export const CutIcon = icon('M6.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.3 15.6 17 4M15.7 15.6 7 4');
export const DuplicateIcon = icon('M8.5 8.5h11v11h-11zM15.5 8.5v-4h-11v11h4M14 11.5v5M11.5 14h5');
export const RedoIcon = icon('M20 9.5H9.5a5 5 0 0 0 0 10H13M16 5.5l4 4-4 4');
export const SelectAllIcon = icon('M4.5 4.5h3M10.5 4.5h3M16.5 4.5h3v3M19.5 10.5v3M19.5 16.5v3h-3M13.5 19.5h-3M7.5 19.5h-3v-3M4.5 13.5v-3M4.5 7.5v-3M8.5 8.5h7v7h-7z');
export const ZoomInIcon = icon('M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15.5 15.5l5 5M10.5 7.5v6M7.5 10.5h6');
export const ZoomOutIcon = icon('M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15.5 15.5l5 5M7.5 10.5h6');
export const FitIcon = icon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z');
export const ActualSizeIcon = icon('M4 5.5h16v13H4zM9 9.5l1.5-1v7M14 9.5l1.5-1v7');
export const WorkflowIcon = icon('M4.5 4.5h5v5h-5zM14.5 14.5h5v5h-5zM7 9.5V17h7.5');
export const NewWorkflowIcon = icon('M4.5 4.5h5v5h-5zM7 9.5V17h6M18 12v8M14 16h8');
export const NewTableIcon = icon('M4.5 5.5h15v6M4.5 5.5v13h8M4.5 10h15M10 5.5v13M18 13v8M14 17h8');
export const SaveAllIcon = icon('M4.5 8.5h11l2 2v9h-13zM7.5 8.5v4h6v-4M7.5 4.5h11l2 2v9');
export const SolutionsIcon = icon('M4.5 4.5h6l1.5 2h7.5v4M6.5 10.5v8h4M6.5 14.5h4M12.5 12.5h7v4h-7zM12.5 17.5h7');
export const PropertiesIcon = icon('M4.5 7h6M14.5 7h5M10.5 4.5v5M4.5 17h3M11.5 17h8M7.5 14.5v5');
export const ErrorsIcon = icon('M12 4.5 20.5 19.5h-17zM12 10v4.5M12 17v.01');
export const OutputIcon = icon('M4.5 5.5h15v13h-15zM7.5 9.5l2.5 2.5-2.5 2.5M12 14.5h4.5');
export const MapIcon = icon('M4.5 6.5 9.5 4.5l5 2 5-2v13l-5 2-5-2-5 2zM9.5 4.5v13M14.5 6.5v13');
export const GridIcon = icon('M4.5 4.5h15v15h-15zM4.5 9.5h15M4.5 14.5h15M9.5 4.5v15M14.5 4.5v15');
export const SnapIcon = icon('M6 4.5v6a6 6 0 0 0 12 0v-6M6 8.5h3M15 8.5h3M9 4.5v6a3 3 0 0 0 6 0v-6');
export const FolderIcon = icon('M3.5 6h6l2 2.5h9V19h-17z');
export const SolutionIcon = icon('M4.5 4.5h15v15h-15zM8 9h8M8 12h8M8 15h5');
export const TaskIcon = icon('M5.5 4.5h13v15h-13zM8.5 9l1.5 1.5 3-3M14.5 9.5h1.5M8.5 15h7');
export const DecisionIcon = icon('M12 3.5 20.5 12 12 20.5 3.5 12z');
export const StartIcon = icon('M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM10 8.5l5 3.5-5 3.5z');
export const EndIcon = icon('M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM9 9h6v6H9z');
export const WaitIcon = icon('M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2');
export const LinesIcon = icon('M4.5 6.5h5v5h5v6h5M4.5 6.5h0M19.5 17.5h0');
export const LayoutIcon = icon('M4.5 4.5h5v4h-5zM14.5 4.5h5v4h-5zM9.5 15.5h5v4h-5zM7 8.5v3.5h10V8.5M12 12v3.5');
export const RoundedLinesIcon = icon('M4.5 17.5h5a2 2 0 0 0 2-2v-7a2 2 0 0 1 2-2h6');
export const SquareLinesIcon = icon('M4.5 17.5h7v-11h8');
export const StepLinesIcon = icon('M4.5 17.5h3.5v-5.5h8v-5.5h3.5');
export const CurveLinesIcon = icon('M4.5 17.5c7 0 8-11 15-11');
export const StraightLinesIcon = icon('M4.5 17.5l15-11');
export const AlignIcon = icon('M4.5 4.5v15M7.5 7.5h10v4h-10zM7.5 14.5h6v4h-6z');
export const ToolboxIcon = icon('M4.5 9.5h15v10h-15zM9 9.5v-3h6v3M4.5 13.5h15M11 12.5v2h2v-2');
export const ColumnIcon = icon('M4.5 5.5h15v13h-15zM4.5 9.5h15M4.5 13.5h15M17 15.5v6M14 18.5h6');
export const RelationIcon = icon('M3.5 5.5h7v5h-7zM13.5 13.5h7v5h-7zM10.5 8h3v8h0M13.5 16h-3');
export const SunIcon = icon('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4');
export const MoonIcon = icon('M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z');
export const DensityIcon = icon('M4 5h16M4 9.5h16M4 14h16M4 18.5h16');
export const PaletteIcon = icon('M12 3.5a8.5 8.5 0 0 0 0 17c1.1 0 1.7-.8 1.7-1.7 0-1.3-1-1.5-1-2.6 0-.9.7-1.7 1.7-1.7H17a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01');
export const StepIcon = icon('M5 13a7 7 0 0 1 12.5-4.3M18 4.5v4.5h-4.5M10.5 18.5h3');
export const ImageIcon = icon('M4.5 5.5h15v13h-15zM4.5 15.5l4.5-4.5 4 4 2.5-2.5 4 4M15 9.5h.01');
export const SqlIcon = icon('M7 3.5h7l4 4v13H7zM14 3.5v4h4M10.5 12l-2 2 2 2M14.5 12l2 2-2 2');
export const AutomationIcon = icon('M13.5 3.5 6 13.5h5.5l-1 7 7.5-10h-5.5z');
export const NewAutomationIcon = icon('M11.5 3.5 4.5 12.5h5l-1 6.5 4-5.5M18 12v8M14 16h8');
export const HttpIcon = icon('M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM3.5 12h17M12 3.5c2.3 2.5 3.4 5.3 3.4 8.5s-1.1 6-3.4 8.5c-2.3-2.5-3.4-5.3-3.4-8.5s1.1-6 3.4-8.5z');
export const ConnectionIcon = icon('M9 15l6-6M7.5 11.5 5 14a3.5 3.5 0 0 0 5 5l2.5-2.5M16.5 12.5 19 10a3.5 3.5 0 0 0-5-5l-2.5 2.5');
