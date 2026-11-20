/**
 * The app's own outline icons, drawn from paths in a 24 by 24 box, for what the kit's glyphs do not draw (an envelope,
 * a reply, a flag). Each is a function, so every place that shows one builds its own: the ribbon, its "more" menu and
 * the menus. Their size comes from where they stand.
 */
function icon(d: string, fill = false) {
    return () => (
        <svg class="ml-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d={d} fill={fill ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
    );
}

/** A glyph of the kit, drawn by the design language in use, for the controls that take an icon rather than a glyph name. */
export function glyphIcon(name: string) {
    return () => <span class="mx-glyph" data-icon={name} aria-hidden="true" />;
}

export const MailIcon =icon('M3.5 6.5h17v11h-17zM3.5 7l8.5 6.5L20.5 7');
export const MailOpenIcon = icon('M3.5 10 12 4.5l8.5 5.5v9.5h-17zM3.5 10.5l8.5 5.5 8.5-5.5');
export const NewMailIcon = icon('M14 6.5H3.5v11h17V12M3.5 7l8.5 6.5 3.5-2.7M19 3v6M16 6h6');
export const CalendarIcon = icon('M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5');
export const TodayIcon = icon('M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5M9.5 13.5h5V17h-5z');
export const NewEventIcon = icon('M14 6.5H4V20h16v-6M4 10.5h7M8.5 3.5v5M18 3v6M15 6h6');
export const PeopleIcon = icon('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.2 3.2 0 0 1 0 6.3M18 14.8c2 .7 3.2 2.5 3.5 5.2');
export const PersonAddIcon = icon('M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20c.5-3.5 3.2-5.5 6.5-5.5 1.3 0 2.5.3 3.5.9M18.5 14v6M15.5 17h6');
export const TasksIcon = icon('M4 6l1.5 1.5 3-3M11 6h9M4 12l1.5 1.5 3-3M11 12h9M4.5 17h3v3h-3zM11 18.5h9');
export const NewTaskIcon = icon('M4 6l1.5 1.5 3-3M11 6h9M4 12l1.5 1.5 3-3M11 12h4M4.5 17h3v3h-3zM11 18.5h4M18.5 14v6M15.5 17h6');
export const InboxIcon = icon('M3.5 13.5 6 5h12l2.5 8.5V19h-17zM3.5 13.5h5l1 2.5h5l1-2.5h5');
export const FolderIcon = icon('M3.5 6h6l2 2.5h9V19h-17z');
export const NewFolderIcon = icon('M3.5 6h6l2 2.5h9V19h-17zM12 11v5.5M9.25 13.75h5.5');
export const DraftsIcon = icon('M14.5 4.5l5 5L9 20H4v-5zM12.5 6.5l5 5');
export const SentIcon = icon('M21 3.5 3 10.5l7 3 3 7zM21 3.5 10 13.5');
export const ArchiveIcon = icon('M3.5 4.5h17v4h-17zM5 8.5V20h14V8.5M10 12.5h4');
export const JunkIcon = icon('M12 3.5 5 6.5v5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9v-5zM9.5 10l5 5M14.5 10l-5 5');
export const DeletedIcon = icon('M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5 7.5 20h9l1-13.5M10 10.5v6M14 10.5v6');
export const ReplyIcon = icon('M9.5 6 4 11.5 9.5 17M4 11.5h10a6 6 0 0 1 6 6V19');
export const ReplyAllIcon = icon('M12.5 6 7 11.5l5.5 5.5M7.5 6 2 11.5 7.5 17M7 11.5h7.5a6 6 0 0 1 6 6V19');
export const ForwardIcon = icon('M14.5 6l5.5 5.5-5.5 5.5M20 11.5H10a6 6 0 0 0-6 6V19');
export const FlagIcon = icon('M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12');
export const FlagFilledIcon = icon('M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12z', true);
export const AttachIcon = icon('M19.5 11.5l-7.8 7.8a5 5 0 0 1-7-7l8.4-8.4a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8');
export const TagIcon = icon('M3.5 4h8.5l8.5 8.5-8 8-9-9zM8 8h.01');
export const MoveIcon = icon('M3.5 6h6l2 2.5h9V19h-17zM9 13.75h7.5M14 11.25l2.5 2.5-2.5 2.5');
export const SyncIcon = icon('M20 12a8 8 0 0 1-13.7 5.7M4 12a8 8 0 0 1 13.7-5.7M18 3v4h-4M6 21v-4h4');
export const PrintIcon = icon('M7 8.5V4h10v4.5M7 17H4.5V9h15v8H17M7 14h10v6H7z');
export const DayViewIcon = icon('M5 4.5h14v15H5zM5 8.5h14M8.5 12h7M8.5 15.5h7');
export const WorkWeekIcon = icon('M3.5 4.5h17v15h-17zM3.5 8.5h17M6.9 8.5v11M10.3 8.5v11M13.7 8.5v11M17.1 8.5v11');
export const WeekIcon = icon('M3 4.5h18v15H3zM3 8.5h18M5.6 8.5v11M8.1 8.5v11M10.7 8.5v11M13.3 8.5v11M15.9 8.5v11M18.4 8.5v11');
export const MonthIcon = icon('M3.5 4.5h17v15h-17zM3.5 9.5h17M3.5 14.5h17M9.2 4.5v15M14.8 4.5v15');
export const AgendaIcon = icon('M4 6h2M9 6h11M4 12h2M9 12h11M4 18h2M9 18h11');
export const PhoneIcon = icon('M6.5 3.5h3l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2z');
export const VideoIcon = icon('M3.5 7h11v10h-11zM14.5 10.5 20.5 7v10l-6-3.5');
export const CircleIcon = icon('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z');
export const CheckCircleIcon = icon('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8 12.5l2.5 2.5 5.5-6');
export const ImportantIcon = icon('M12 4.5v10M12 19v.01');
export const HelpIcon = icon('M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.01');
export const KeyboardIcon = icon('M3 6.5h18v11H3zM6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8');
export const SunIcon = icon('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4');
export const MoonIcon = icon('M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z');
export const SortIcon = icon('M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5');
export const PaneRightIcon = icon('M3.5 5h17v14h-17zM13 5v14');
export const PaneBottomIcon = icon('M3.5 5h17v14h-17zM3.5 13h17');
export const PaneOffIcon = icon('M3.5 5h17v14h-17z');
export const SidebarIcon = icon('M3.5 5h17v14h-17zM9 5v14');
export const PreviewIcon = icon('M4 6h16M4 10h10M4 15h16M4 19h10');
export const DensityIcon = icon('M4 5h16M4 9.5h16M4 14h16M4 18.5h16');
export const PaletteIcon = icon('M12 3.5a8.5 8.5 0 0 0 0 17c1.1 0 1.7-.8 1.7-1.7 0-1.3-1-1.5-1-2.6 0-.9.7-1.7 1.7-1.7H17a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01');
export const BirthdayIcon = icon('M4.5 20v-7.5h15V20zM4.5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 1.5-.5 1.5-.5M12 12.5V9M12 6.5c-.8-.7-.8-1.8 0-3 .8 1.2.8 2.3 0 3z');
