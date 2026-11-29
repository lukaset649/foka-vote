import { accessGate } from '../support/ui/access-gate';
import { uploadForm } from '../support/ui/upload-form';

const NICKNAME_PENDING = 'Przydzielanie…';

function expectAssignedNickname(): Cypress.Chainable<string> {
  return cy
    .findByLabelText('Twój pseudonim')
    .should('not.have.value', NICKNAME_PENDING)
    .invoke('val')
    .then((value) => String(value));
}

describe('contest access code', () => {
  beforeEach(() => {
    cy.seed('createContest', {
      phase: 'SUBMISSIONS',
      slug: 'nocne-miasto',
      title: 'Nocne miasto',
      accessCode: 'FOKA2026',
    });
  });

  it('asks for the code before the submission form', () => {
    cy.visit('/contest/nocne-miasto');
    cy.findByRole('link', { name: 'Wyślij swoją pracę' }).click();

    cy.location('pathname').should('eq', '/contest/nocne-miasto/gate');
    cy.findByRole('heading', { name: 'Wymagany kod dostępu' }).should('be.visible');

    accessGate.enter('ZLYKOD');
    accessGate.expectInvalidCode();
    accessGate.enter('FOKA2026');

    cy.location('pathname').should('eq', '/contest/nocne-miasto/submit');
    cy.findByRole('heading', { name: 'Zgłoś swoją pracę: Nocne miasto' }).should('be.visible');
    expectAssignedNickname();
  });

  it('accepts the code from a shared link', () => {
    cy.visit('/contest/nocne-miasto?kod=FOKA2026');
    cy.location('search').should('eq', '');
    cy.findByRole('link', { name: 'Wyślij swoją pracę' }).click();

    cy.location('pathname').should('eq', '/contest/nocne-miasto/submit');
    expectAssignedNickname();
  });
});

describe('submission form', () => {
  beforeEach(() => {
    cy.seed('createContest', {
      phase: 'SUBMISSIONS',
      slug: 'wiosna',
      title: 'Wiosna',
      maxArtworksPerSubmission: 3,
    });
  });

  it('uploads photos, shows a preview and confirms the nickname', () => {
    cy.visit('/contest/wiosna/submit');
    expectAssignedNickname().as('nickname');

    uploadForm.fillAuthor('Anna', 'Nowak');
    cy.findByLabelText('Opis (opcjonalnie)').type('Spacer o świcie');

    uploadForm.addPhotos(['poranek.jpg', 'mgla.jpg']);
    cy.findByText('Zdjęcia: 2 z 3').should('be.visible');
    cy.findAllByText('Wysłane').should('have.length', 2);

    uploadForm.setPhotoTitle(0, 'Poranek');
    uploadForm.acceptRules();
    cy.findByRole('button', { name: 'Przejdź do podglądu' }).click();

    cy.location('pathname').should('eq', '/contest/wiosna/submit/preview');
    cy.findByRole('heading', { name: 'Podgląd zgłoszenia' }).should('be.visible');
    cy.findByText('Anna Nowak').should('be.visible');
    cy.findByText('Spacer o świcie').should('be.visible');
    cy.findByRole('img', { name: 'Poranek' }).should('be.visible');
    cy.findByRole('img', { name: 'Praca 2' }).should('be.visible');
    cy.findByRole('button', { name: 'Wyślij' }).click();

    cy.location('pathname').should('eq', '/contest/wiosna/submit/confirmation');
    cy.findByRole('heading', { name: 'Zgłoszenie przyjęte' }).should('be.visible');
    cy.get<string>('@nickname').then((nickname) => {
      cy.contains('strong', nickname).should('be.visible');
      cy.findByRole('img', { name: nickname }).should('be.visible');
    });
    cy.findByRole('img', { name: 'Poranek' }).should('be.visible');
  });

  it('requires accepting the rules', () => {
    cy.visit('/contest/wiosna/submit');
    expectAssignedNickname();
    uploadForm.fillAuthor('Anna', 'Nowak');
    uploadForm.addPhotos(['photo.jpg']);

    cy.findByRole('button', { name: 'Przejdź do podglądu' }).click();

    cy.findByText('Musisz zaakceptować regulamin konkursu, aby wysłać zgłoszenie').should(
      'be.visible',
    );
    cy.location('pathname').should('eq', '/contest/wiosna/submit');
  });
});
