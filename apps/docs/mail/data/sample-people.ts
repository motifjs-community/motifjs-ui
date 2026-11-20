import type { Person } from '../model/person';
import type { PersonGroup } from '../model/person-group';

export const ME = { name: 'Ada Yılmaz', email: 'ada.yilmaz@example.com' };

export const PERSON_GROUPS: PersonGroup[] = [
    { key: 'all', name: 'All contacts', count: 0 },
    { key: 'favorites', name: 'Favorites', count: 0 },
    { key: 'design', name: 'Design team', count: 0 },
    { key: 'website', name: 'Website relaunch', count: 0 },
    { key: 'clients', name: 'Clients', count: 0 },
    { key: 'friends', name: 'Friends and family', count: 0 }
];

const person = (id: number, name: string, email: string, title: string, company: string, department: string, city: string, phone: string, groups: string[], extra: Partial<Person> = {}): Person => ({
    id,
    name,
    email,
    phone,
    title,
    company,
    department,
    city,
    birthday: null,
    notes: '',
    status: 'offline',
    favorite: false,
    groups,
    ...extra
});

/** The address book: colleagues at the studio, people at the clients, and friends. */
export function samplePeople(): Person[] {
    const year = new Date().getFullYear();
    return [
        person(1, 'Mert Kaya', 'mert.kaya@example.com', 'Engineering lead', 'Studio', 'Engineering', 'İstanbul', '+90 212 555 01 10', ['website'], { status: 'online', favorite: true, notes: 'Owns the release plan of the website.' }),
        person(2, 'Lena Fischer', 'lena.fischer@example.com', 'Product manager', 'Studio', 'Product', 'Berlin', '+49 30 5550 1120', ['website', 'design'], { status: 'busy', favorite: true }),
        person(3, 'Jonas Weber', 'jonas.weber@example.com', 'Front-end developer', 'Studio', 'Engineering', 'Berlin', '+49 30 5550 1121', ['website'], { status: 'away' }),
        person(4, 'Hana Sato', 'hana.sato@example.com', 'Product designer', 'Studio', 'Design', 'Tokyo', '+81 3 5550 0144', ['design', 'website'], { status: 'online', favorite: true, birthday: new Date(year, 3, 18) }),
        person(5, 'Sofia Romano', 'sofia.romano@example.com', 'Marketing manager', 'Studio', 'Marketing', 'Milan', '+39 02 5550 1310', ['website']),
        person(6, 'Priya Raman', 'priya.raman@example.com', 'Data analyst', 'Studio', 'Product', 'London', '+44 20 5550 0188', ['design'], { status: 'online' }),
        person(7, 'Daniel Okafor', 'daniel.okafor@example.com', 'Finance partner', 'Studio', 'Finance', 'London', '+44 20 5550 0190', [], { notes: 'Send budget changes before the 25th.' }),
        person(8, 'Elif Demir', 'elif.demir@example.com', 'People partner', 'Studio', 'People', 'İstanbul', '+90 212 555 01 30', [], { status: 'away' }),
        person(9, 'Omar Haddad', 'omar.haddad@example.com', 'IT support', 'Studio', 'IT', 'Amman', '+962 6 555 0101', []),
        person(10, 'Noah Bennett', 'noah.bennett@example.org', 'Head of digital', 'Harbor Goods', 'Digital', 'Toronto', '+1 416 555 0142', ['clients'], { status: 'online', notes: 'Prefers a call over long threads.' }),
        person(11, 'Lucas Martin', 'lucas.martin@example.org', 'Buyer', 'Harbor Goods', 'Purchasing', 'Lyon', '+33 4 55 50 12 34', ['clients']),
        person(12, 'Maya Cohen', 'maya.cohen@example.net', 'Counsel', 'Cohen Legal', 'Legal', 'Tel Aviv', '+972 3 555 0177', ['clients']),
        person(13, 'Zeynep Arslan', 'zeynep.arslan@example.net', 'Architect', '', '', 'İzmir', '+90 232 555 04 40', ['friends'], { favorite: true, birthday: new Date(year, new Date().getMonth(), new Date().getDate() + 3) }),
        person(14, 'Can Yılmaz', 'can.yilmaz@example.net', 'Student', '', '', 'Ankara', '+90 312 555 02 20', ['friends'], { status: 'online' })
    ];
}
