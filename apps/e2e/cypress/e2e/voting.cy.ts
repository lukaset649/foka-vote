const AUTHORS = [
  { alias: 'Foka', firstName: 'Anna', lastName: 'Nowak' },
  { alias: 'Mewa', firstName: 'Bartek', lastName: 'Lis' },
  { alias: 'Kos', firstName: 'Celina', lastName: 'Wójcik' },
] as const;

function seedContestWithAuthors(phase: 'VOTING' | 'CLOSED') {
  return cy
    .seed('createContest', { phase, slug: 'jesien', title: 'Jesień' })
    .then((contest) =>
      cy
        .seed('createSubmission', contest.id, AUTHORS[0])
        .then((foka) =>
          cy
            .seed('createSubmission', contest.id, AUTHORS[1])
            .then((mewa) =>
              cy
                .seed('createSubmission', contest.id, AUTHORS[2])
                .then((kos) => ({ contest, foka, mewa, kos })),
            ),
        ),
    );
}

function pickCard(alias: string) {
  cy.contains('button', alias).click();
}

function resultRows() {
  return cy.get('tbody tr');
}

describe('voting', () => {
  it('records a vote card and shows it again on the next visit', () => {
    seedContestWithAuthors('VOTING');

    cy.visit('/contest/jesien');
    cy.findByRole('link', { name: 'Głosuj' }).click();
    cy.findByRole('heading', { name: 'Głosuj: Jesień' }).should('be.visible');
    cy.findByRole('button', { name: 'Wyślij' }).should('be.disabled');

    pickCard('Mewa');
    pickCard('Foka');
    pickCard('Kos');
    cy.contains('li', '3 pkt').should('contain.text', 'Mewa');
    cy.contains('li', '2 pkt').should('contain.text', 'Foka');
    cy.contains('li', '1 pkt').should('contain.text', 'Kos');
    cy.findByRole('button', { name: 'Wyślij' }).click();

    cy.location('pathname').should('eq', '/contest/jesien/vote/confirmation');
    cy.findByRole('heading', { name: 'Głos przyjęty' }).should('be.visible');
    cy.contains('li', 'Mewa').should('contain.text', '3 pkt');

    cy.visit('/contest/jesien/vote');
    cy.findByText('Twój głos w tym konkursie został już zapisany.').should('be.visible');
    cy.contains('li', '3 pkt').should('contain.text', 'Mewa');
    cy.findByRole('button', { name: 'Wyślij' }).should('not.exist');
    cy.contains('button', 'Foka').should('be.disabled');
  });

  it('lets a voter change picks before sending', () => {
    seedContestWithAuthors('VOTING');

    cy.visit('/contest/jesien/vote');
    pickCard('Mewa');
    pickCard('Foka');
    pickCard('Mewa');
    pickCard('Kos');

    cy.contains('li', '3 pkt').should('contain.text', 'Kos');
    cy.contains('li', '2 pkt').should('contain.text', 'Foka');
    cy.findByRole('button', { name: 'Wyślij' }).should('be.disabled');
  });
});

describe('results', () => {
  it('ranks authors once the contest is closed and reacts to a voided card', () => {
    seedContestWithAuthors('CLOSED').then(({ contest, foka, mewa, kos }) => {
      cy.seed('createVoteCard', contest.id, [
        { submissionId: foka.id, points: 3 },
        { submissionId: mewa.id, points: 2 },
        { submissionId: kos.id, points: 1 },
      ]);
      cy.seed('createVoteCard', contest.id, [
        { submissionId: mewa.id, points: 3 },
        { submissionId: kos.id, points: 2 },
        { submissionId: foka.id, points: 1 },
      ]);

      cy.visit('/contest/jesien/results');
      cy.findByText('2 oddane karty do głosowania').should('be.visible');
      resultRows().should('have.length', 3);
      resultRows().eq(0).should('contain.text', 'Bartek Lis (Mewa)').and('contain.text', '5 pkt');
      resultRows().eq(1).should('contain.text', 'Anna Nowak (Foka)').and('contain.text', '4 pkt');
      resultRows().eq(2).should('contain.text', 'Celina Wójcik (Kos)').and('contain.text', '3 pkt');

      cy.loginAsAdmin();
      cy.visit(`/admin/contests/${contest.id}/submissions`);
      cy.findByRole('button', { name: 'Karty do głosowania' }).click();
      cy.contains('tr', 'Mewa (3 pkt)').within(() => {
        cy.findByRole('button', { name: 'Unieważnij' }).click();
      });
      cy.findByRole('dialog').within(() => {
        cy.findByLabelText('Powód (opcjonalnie)').type('Podwójny głos');
        cy.findByRole('button', { name: 'Unieważnij' }).click();
      });
      cy.contains('tr', 'Mewa (3 pkt)').should('contain.text', 'unieważniona (Podwójny głos)');

      cy.visit('/contest/jesien/results');
      cy.findByText('1 oddana karta do głosowania').should('be.visible');
      resultRows().eq(0).should('contain.text', 'Anna Nowak (Foka)').and('contain.text', '3 pkt');
      resultRows().eq(1).should('contain.text', 'Bartek Lis (Mewa)').and('contain.text', '2 pkt');
    });
  });

  it('hides results while voting is still open', () => {
    seedContestWithAuthors('VOTING');

    cy.visit('/contest/jesien/results');

    cy.findByText('Głosowanie trwa. Wyniki zostaną ujawnione po jego zakończeniu.').should(
      'be.visible',
    );
    cy.get('table').should('not.exist');
  });
});
