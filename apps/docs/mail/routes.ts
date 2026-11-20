import type { RouteItem } from '@motifx/core';
import { Shell } from './Shell';

/** The parts of the app, in the order of the rail; each is loaded when first opened. */
export const SCREENS = [
    { key: 'mail', path: '/', label: 'Mail', load: () => import('./screens/MailScreen') },
    { key: 'calendar', path: '/calendar', label: 'Calendar', load: () => import('./screens/CalendarScreen') },
    { key: 'people', path: '/people', label: 'People', load: () => import('./screens/PeopleScreen') },
    { key: 'tasks', path: '/tasks', label: 'Tasks', load: () => import('./screens/TasksScreen') }
] as const;

export type ScreenKey = (typeof SCREENS)[number]['key'];

export const routes: RouteItem[] = [
    {
        path: '/',
        control: Shell,
        childs: SCREENS.map(s => ({ path: s.path, name: s.key, meta: { screen: s.key }, control: s.load }) as RouteItem)
    }
];
