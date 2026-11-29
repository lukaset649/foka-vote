import type { Factories, FactoryName } from '../tasks/database';

type Serialized<T> = T extends Date
  ? string
  : T extends (infer U)[]
    ? Serialized<U>[]
    : T extends object
      ? { [K in keyof T]: Serialized<T[K]> }
      : T;

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- Cypress commands are typed through its namespace
  namespace Cypress {
    interface Chainable {
      seed<K extends FactoryName>(
        factory: K,
        ...args: Parameters<Factories[K]>
      ): Chainable<Serialized<Awaited<ReturnType<Factories[K]>>>>;
      loginAsAdmin(): Chainable<void>;
    }
  }
}

Cypress.Commands.add('seed', (factory: FactoryName, ...args: unknown[]) =>
  cy.task('db:seed', { factory, args }),
);

Cypress.Commands.add('loginAsAdmin', () => {
  cy.session('admin', () => {
    cy.request('POST', `${Cypress.expose('apiUrl') as string}/api/admin/login`, {
      password: Cypress.expose('adminPassword') as string,
    });
  });
});

export {};
