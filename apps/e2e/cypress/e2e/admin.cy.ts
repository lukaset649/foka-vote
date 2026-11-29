import { contestForm } from '../support/ui/contest-form';
import { homePage } from '../support/ui/home-page';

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
    contestForm.fillSchedule({
      submissionStart: -1,
      submissionDeadline: 6,
      votingStart: 7,
      votingEnd: 14,
    });
    cy.findByRole('button', { name: 'Utwórz konkurs' }).click();

    cy.location('pathname').should('eq', '/admin/contests');
    cy.findByText('Jesienne światło').should('be.visible');

    cy.visit('/');
    homePage.currentContests().should('contain.text', 'Jesienne światło');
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
    contestForm.fillSchedule({
      submissionStart: 1,
      submissionDeadline: 7,
      votingStart: 8,
      votingEnd: 15,
    });
    cy.findByRole('button', { name: 'Utwórz konkurs' }).click();

    cy.location('pathname').should('eq', '/admin/contests');
    cy.findByText('Mgła nad rzeką').should('be.visible');

    cy.visit('/admin/topics');
    cy.findByText(/Nie ma jeszcze żadnych tematów/).should('be.visible');
    cy.findByRole('button', { name: 'Losuj temat' }).should('not.exist');
  });
});
