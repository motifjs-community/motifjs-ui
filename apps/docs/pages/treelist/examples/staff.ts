/** A person on the staff: flat rows that name their manager. */
export interface Person {
  id: number;
  managerId: number | null;
  name: string;
  title: string;
  department: string;
  hired: Date;
}

export const STAFF: Person[] = [
  { id: 1, managerId: null, name: 'Selin Aydın', title: 'Chief executive', department: 'Board', hired: new Date(2012, 2, 1) },
  { id: 2, managerId: 1, name: 'Mert Kaya', title: 'Head of sales', department: 'Sales', hired: new Date(2014, 5, 16) },
  { id: 3, managerId: 2, name: 'Deniz Şahin', title: 'Account manager', department: 'Sales', hired: new Date(2018, 0, 8) },
  { id: 4, managerId: 2, name: 'Ece Yıldız', title: 'Account manager', department: 'Sales', hired: new Date(2019, 8, 2) },
  { id: 5, managerId: 1, name: 'Can Demir', title: 'Head of engineering', department: 'Engineering', hired: new Date(2013, 10, 4) },
  { id: 6, managerId: 5, name: 'Zeynep Arslan', title: 'Web lead', department: 'Engineering', hired: new Date(2016, 3, 11) },
  { id: 7, managerId: 6, name: 'Burak Çelik', title: 'Developer', department: 'Engineering', hired: new Date(2020, 1, 24) },
  { id: 8, managerId: 6, name: 'Elif Koç', title: 'Developer', department: 'Engineering', hired: new Date(2021, 6, 5) },
  { id: 9, managerId: 5, name: 'Emre Öztürk', title: 'Mobile lead', department: 'Engineering', hired: new Date(2017, 9, 30) },
  { id: 10, managerId: 9, name: 'Ayşe Polat', title: 'Developer', department: 'Engineering', hired: new Date(2022, 4, 17) },
  { id: 11, managerId: 1, name: 'Kerem Aksoy', title: 'Head of finance', department: 'Finance', hired: new Date(2015, 7, 3) },
  { id: 12, managerId: 11, name: 'Naz Erdem', title: 'Accountant', department: 'Finance', hired: new Date(2019, 11, 9) },
];
