const DAY_MS = 24 * 60 * 60 * 1000;

function dateTimeLocal(offsetDays: number): string {
  const date = new Date(Date.now() + offsetDays * DAY_MS);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

describe('admin login', () => {
  it('sends a visitor without a session to the login page', () => {
    cy.visit('/admin/contests');

    cy.location('pathname').should('eq', '/admin/login');
    cy.findByRole('heading', { name: 'Logowanie administratora' }).should('be.visible');
  });

  it('rejects a wrong password', () => {
    cy.visit('/admin/login');

    cy.findByLabelText('Hasło').type('wrong-password');
    cy.findByRole('button', { name: 'Zaloguj się' }).click();

    cy.findByText('Nieprawidłowe hasło').should('be.visible');
    cy.location('pathname').should('eq', '/admin/login');
  });

  it('opens the contests list after a correct password', () => {
    cy.visit('/admin/login');

    cy.findByLabelText('Hasło').type(Cypress.expose('adminPassword') as string, { log: false });
    cy.findByRole('button', { name: 'Zaloguj się' }).click();

    cy.location('pathname').should('eq', '/admin/contests');
    cy.findByRole('heading', { name: 'Konkursy' }).should('be.visible');
  });
});

describe('contest form', () => {
  beforeEach(() => {
    cy.loginAsAdmin();
  });

  it('creates a contest that shows up in the admin and public lists', () => {
    cy.visit('/admin/contests');
    cy.findByRole('link', { name: 'Nowy konkurs' }).click();

    cy.findByLabelText('Tytuł').type('Jesienne światło');
    cy.findByLabelText('Opis').type('Zdjęcia z jesiennych spacerów');
    cy.findByLabelText('Rozpoczęcie zgłoszeń').type(dateTimeLocal(-1));
    cy.findByLabelText('Termin zgłoszeń').type(dateTimeLocal(6));
    cy.findByLabelText('Rozpoczęcie głosowania').type(dateTimeLocal(7));
    cy.findByLabelText('Zakończenie głosowania').type(dateTimeLocal(14));
    cy.findByRole('button', { name: 'Utwórz konkurs' }).click();

    cy.location('pathname').should('eq', '/admin/contests');
    cy.findByText('Jesienne światło').should('be.visible');

    cy.visit('/');
    cy.findByRole('heading', { name: 'Aktualne' })
      .parent()
      .within(() => {
        cy.findByText('Jesienne światło').should('be.visible');
      });
  });
});

describe('contest topics', () => {
  beforeEach(() => {
    cy.loginAsAdmin();
  });

  it('adds a topic, draws it and turns it into a contest', () => {
    cy.visit('/admin/topics');

    cy.findByLabelText('Nowy temat konkursu').type('Mgła nad rzeką');
    cy.findByRole('button', { name: 'Dodaj' }).click();
    cy.findByRole('heading', { name: '1 temat' }).should('be.visible');

    cy.findByRole('button', { name: 'Losuj temat' }).click();
    cy.findByText('Wylosowany temat', { timeout: 10_000 }).should('be.visible');
    cy.findByRole('link', { name: 'Utwórz konkurs' }).click();

    cy.location('pathname').should('eq', '/admin/contests/new');
    cy.findByText(/Konkurs z wylosowanego tematu "Mgła nad rzeką"/).should('be.visible');
    cy.findByLabelText('Tytuł').should('have.value', 'Mgła nad rzeką');
    cy.findByLabelText('Rozpoczęcie zgłoszeń').type(dateTimeLocal(1));
    cy.findByLabelText('Termin zgłoszeń').type(dateTimeLocal(7));
    cy.findByLabelText('Rozpoczęcie głosowania').type(dateTimeLocal(8));
    cy.findByLabelText('Zakończenie głosowania').type(dateTimeLocal(15));
    cy.findByRole('button', { name: 'Utwórz konkurs' }).click();

    cy.location('pathname').should('eq', '/admin/contests');
    cy.findByText('Mgła nad rzeką').should('be.visible');

    cy.visit('/admin/topics');
    cy.findByText(/Nie ma jeszcze żadnych tematów/).should('be.visible');
    cy.findByRole('button', { name: 'Losuj temat' }).should('not.exist');
  });
});
