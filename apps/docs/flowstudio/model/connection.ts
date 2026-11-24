/** What a connection reaches: a database, an email account, or the address of a service. */
export type ConnectionType = 'database' | 'email' | 'http';

export const CONNECTION_TYPES: readonly ConnectionType[] = ['database', 'email', 'http'];

/**
 * A connection of the solution, by its name alone: a step names it, and the server that runs the automation knows its
 * address, its account and its secrets. Nothing secret is kept here.
 */
export interface SolutionConnection {
    name: string;
    type: ConnectionType;
    description: string;
}

/** The connections the demos use. */
export function sampleConnections(): SolutionConnection[] {
    return [
        { name: 'shop-db', type: 'database', description: 'The shop database' },
        { name: 'sales-mail', type: 'email', description: 'The sales team mailbox' },
        { name: 'crm-api', type: 'http', description: 'The customer service' }
    ];
}
