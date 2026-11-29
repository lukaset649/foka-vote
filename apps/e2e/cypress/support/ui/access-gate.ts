export const accessGate = {
  enter(code: string) {
    cy.findByLabelText(/^Kod dostępu/)
      .clear()
      .type(code);
    cy.findByRole('button', { name: 'Wejdź' }).click();
  },

  expectInvalidCode() {
    cy.findByText('Nieprawidłowy kod dostępu').should('be.visible');
  },
};
