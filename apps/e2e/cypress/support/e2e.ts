import '@testing-library/cypress/add-commands';
import './commands';

beforeEach(() => {
  cy.task('db:reset');
});

Cypress.on('window:before:load', (win) => {
  win.localStorage.setItem('foka-lang', 'pl');
});
