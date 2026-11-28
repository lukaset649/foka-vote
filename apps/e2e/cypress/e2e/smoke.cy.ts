describe('home page', () => {
  it('lists running contests apart from the others', () => {
    cy.seed('createContest', { phase: 'SUBMISSIONS', title: 'Wiosna w mieście' });
    cy.seed('createContest', { phase: 'CLOSED', title: 'Zima nad morzem' });

    cy.visit('/');

    cy.findByRole('heading', { name: 'Aktualne' })
      .parent()
      .within(() => {
        cy.findByText('Wiosna w mieście').should('be.visible');
      });
    cy.findByRole('heading', { name: 'Wszystkie konkursy' })
      .parent()
      .within(() => {
        cy.findByText('Zima nad morzem').should('be.visible');
      });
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
