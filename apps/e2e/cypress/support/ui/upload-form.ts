const PHOTO_FIXTURE = 'cypress/fixtures/photo.jpg';
const UPLOAD_TIMEOUT_MS = 20_000;

export const uploadForm = {
  fillAuthor(firstName: string, lastName: string) {
    cy.findByLabelText('Imię').type(firstName);
    cy.findByLabelText('Nazwisko').type(lastName);
  },

  addPhotos(fileNames: string[]) {
    cy.get('input[type="file"]').selectFile(
      fileNames.map((fileName) => ({ contents: PHOTO_FIXTURE, fileName })),
      { force: true },
    );
    cy.findByText('Wszystkie zdjęcia wysłane', { timeout: UPLOAD_TIMEOUT_MS }).should('be.visible');
  },

  setPhotoTitle(index: number, title: string) {
    cy.findAllByLabelText('Tytuł (opcjonalnie)').eq(index).type(title);
  },

  acceptRules() {
    cy.findByRole('checkbox').check();
  },
};
