import { homePage } from '../support/ui/home-page';

describe('home page', () => {
  it('lists running contests apart from the others', () => {
    cy.seed('createContest', { phase: 'SUBMISSIONS', title: 'Wiosna w mieście' });
    cy.seed('createContest', { phase: 'CLOSED', title: 'Zima nad morzem' });

    cy.visit('/');

    homePage.currentContests().should('contain.text', 'Wiosna w mieście');
    homePage.otherContests().should('contain.text', 'Zima nad morzem');
    homePage.currentContests().should('not.contain.text', 'Zima nad morzem');
  });
});

describe('admin panel', () => {
  it('opens for a logged in admin', () => {
    cy.seed('createContest', { phase: 'DRAFT', title: 'Szkic konkursu' });
    cy.loginAsAdmin();

    cy.visit('/admin/contests');

    cy.findByRole('heading', { name: 'Konkursy' }).should('be.visible');
    cy.findByText('Szkic konkursu').should('be.visible');
  });
});
