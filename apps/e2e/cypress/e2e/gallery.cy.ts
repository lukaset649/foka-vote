import { accessGate } from '../support/ui/access-gate';
import { uploadForm } from '../support/ui/upload-form';

describe('gallery albums', () => {
  it('lets the admin create a protected album that visitors can add photos to', () => {
    cy.loginAsAdmin();
    cy.visit('/admin/gallery');
    cy.findByRole('link', { name: 'Utwórz album' }).click();

    cy.findByLabelText('Nazwa albumu').type('Spacer po Gdańsku');
    cy.findByLabelText('Kod dostępu do wysyłania zdjęć (opcjonalnie)').type('MEWA2026');
    cy.findByRole('button', { name: 'Utwórz album' }).click();

    cy.location('pathname').should('eq', '/admin/gallery');
    cy.contains('li', 'Spacer po Gdańsku').should('contain.text', 'Kod: MEWA2026');

    cy.visit('/gallery');
    cy.contains('li', 'Spacer po Gdańsku').within(() => {
      cy.findByRole('link', { name: 'Zobacz album' }).click();
    });
    cy.location('pathname').should('eq', '/gallery/spacer-po-gdansku');
    cy.findByText('W tym albumie nie ma jeszcze zdjęć').should('be.visible');

    cy.findByRole('link', { name: 'Dodaj zdjęcia' }).click();
    cy.location('pathname').should('eq', '/gallery/spacer-po-gdansku/gate');
    accessGate.enter('ZLYKOD');
    accessGate.expectInvalidCode();
    accessGate.enter('MEWA2026');

    cy.location('pathname').should('eq', '/gallery/spacer-po-gdansku/add-photos');
    uploadForm.fillAuthor('Ewa', 'Lis');
    uploadForm.addPhotos(['zuraw.jpg', 'molo.jpg']);
    uploadForm.setPhotoTitle(0, 'Żuraw');
    uploadForm.acceptRules();
    cy.findByRole('button', { name: 'Dodaj zdjęcia' }).click();

    cy.location('pathname').should('eq', '/gallery/spacer-po-gdansku');
    cy.findByRole('heading', { name: 'Ewa Lis' }).should('be.visible');
    cy.findByText('1 zgłoszenie', { exact: false }).should('be.visible');

    cy.findByRole('button', { name: 'Żuraw' }).click();
    cy.findByText('1 / 2').should('be.visible');
    cy.findByRole('button', { name: 'Next' }).click();
    cy.findByText('2 / 2').should('be.visible');
    cy.findByRole('button', { name: 'Close' }).click();
    cy.findByText('2 / 2').should('not.exist');
  });

  it('removes a hidden album from the public gallery', () => {
    cy.seed('createAlbum', { slug: 'molo', title: 'Molo w Sopocie' }).then((album) => {
      cy.seed('createAlbumSubmission', album.id);
    });

    cy.visit('/gallery');
    cy.findByText('Molo w Sopocie').should('be.visible');

    cy.loginAsAdmin();
    cy.visit('/admin/gallery');
    cy.contains('li', 'Molo w Sopocie').within(() => {
      cy.findByRole('button', { name: 'Ukryj' }).click();
      cy.findByText('Ukryty').should('be.visible');
      cy.findByRole('button', { name: 'Pokaż' }).should('be.visible');
    });

    cy.visit('/gallery');
    cy.findByText('Brak albumów').should('be.visible');
    cy.visit('/gallery/molo');
    cy.findByText('Taki album nie istnieje').should('be.visible');
  });
});
