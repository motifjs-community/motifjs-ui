import type { GridColumn } from '@motifx-community/ui';

/** A task of a project, by the work it is part of (`parentId`); the costs are on the tasks at the bottom. */
export interface Task {
  id: number;
  parentId: number | null;
  name: string;
  owner: string;
  hours: number | null;
  cost: number | null;
}

export const BUDGET: Task[] = [
  { id: 1, parentId: null, name: 'Website relaunch', owner: '', hours: null, cost: null },
  { id: 2, parentId: 1, name: 'Design', owner: '', hours: null, cost: null },
  { id: 3, parentId: 2, name: 'Research', owner: 'Mira Hale', hours: 24, cost: 1800 },
  { id: 4, parentId: 2, name: 'Wireframes', owner: 'Mira Hale', hours: 40, cost: 3000 },
  { id: 5, parentId: 2, name: 'Visual design', owner: 'Tomas Reed', hours: 56, cost: 4480 },
  { id: 6, parentId: 1, name: 'Build', owner: '', hours: null, cost: null },
  { id: 7, parentId: 6, name: 'Pages', owner: 'Ada Kerr', hours: 80, cost: 6400 },
  { id: 8, parentId: 6, name: 'Search', owner: 'Ada Kerr', hours: 32, cost: 2560 },
  { id: 9, parentId: 6, name: 'Content import', owner: 'Leo Brandt', hours: 16, cost: 1120 },
  { id: 10, parentId: 1, name: 'Launch', owner: 'Tomas Reed', hours: 12, cost: 960 },
  { id: 11, parentId: null, name: 'Support desk', owner: '', hours: null, cost: null },
  { id: 12, parentId: 11, name: 'Training', owner: 'Leo Brandt', hours: 20, cost: 1400 },
  { id: 13, parentId: 11, name: 'Help articles', owner: '', hours: null, cost: null },
  { id: 14, parentId: 13, name: 'Writing', owner: 'Mira Hale', hours: 30, cost: 2250 },
  { id: 15, parentId: 13, name: 'Review', owner: 'Ada Kerr', hours: 6, cost: 480 },
];

export const columns: GridColumn<Task>[] = [
  { field: 'name', title: 'Task', width: 190, flex: 1 },
  { field: 'owner', title: 'Owner', width: 130 },
  { field: 'hours', title: 'Hours', type: 'number', width: 80 },
  { field: 'cost', title: 'Cost', type: 'number', width: 110, format: { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } },
];
