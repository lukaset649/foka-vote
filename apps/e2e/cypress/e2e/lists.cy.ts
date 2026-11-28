const DAY_MS = 24 * 60 * 60 * 1000;
const COUNT = 12;

function numbered(prefix: string, index: number): string {
  return `${prefix} ${String(index).padStart(2, '0')}`;
}

function createdAt(index: number): Date {
  return new Date(Date.now() - (COUNT - index + 1) * DAY_MS);
}

function otherContests() {
  return cy
    .findByRole('heading', { name: 'Wszystkie konkursy' })
    .parent()
    .find('li:has(a[href^="/contest/"])');
}

function albums() {
  return cy.get('ul > li h2');
}

function expectTitles(
  items: () => Cypress.Chainable<JQuery>,
  first: string,
  last: string,
  count: number,
) {
  items().should('have.length', count);
  items().first().should('contain.text', first);
  items().last().should('contain.text', last);
}

describe('contest list', () => {
  beforeEach(() => {
    for (let index = 1; index <= COUNT; index++) {
      cy.seed('createContest', {
        phase: 'CLOSED',
        title: numbered('Konkurs', index),
        createdAt: createdAt(index),
      });
    }
  });

  it('keeps the page in the url across reloads and history', () => {
    cy.visit('/');
    expectTitles(otherContests, 'Konkurs 12', 'Konkurs 03', 10);

    cy.findByRole('button', { name: 'Strona 2' }).click();
    cy.location('search').should('eq', '?page=2');
    expectTitles(otherContests, 'Konkurs 02', 'Konkurs 01', 2);

    cy.reload();
    expectTitles(otherContests, 'Konkurs 02', 'Konkurs 01', 2);
    cy.findByRole('button', { name: 'Strona 2' }).should('have.attr', 'aria-current', 'page');

    cy.go('back');
    cy.location('search').should('eq', '');
    expectTitles(otherContests, 'Konkurs 12', 'Konkurs 03', 10);
  });

  it('keeps the sort order in the url and resets the page', () => {
    cy.visit('/?page=2');

    cy.findByLabelText('Sortowanie').select('Nazwa A-Z');
    cy.location('search').should('eq', '?sort=title');
    expectTitles(otherContests, 'Konkurs 01', 'Konkurs 10', 10);

    cy.reload();
    cy.findByLabelText('Sortowanie').should('have.value', 'titleAsc');
    expectTitles(otherContests, 'Konkurs 01', 'Konkurs 10', 10);
  });

  it('keeps the search phrase in the url', () => {
    cy.visit('/');

    cy.findByLabelText('Szukaj po nazwie').type('konkurs 11');
    cy.location('search').should('eq', '?q=konkurs+11');
    expectTitles(otherContests, 'Konkurs 11', 'Konkurs 11', 1);
    cy.findByRole('navigation', { name: 'Strony listy' }).should('not.exist');

    cy.reload();
    cy.findByLabelText('Szukaj po nazwie').should('have.value', 'konkurs 11');
    expectTitles(otherContests, 'Konkurs 11', 'Konkurs 11', 1);

    cy.findByLabelText('Szukaj po nazwie').clear().type('zima');
    cy.findByText('Brak wyników dla: zima').should('be.visible');
  });

  it('moves a page past the end back to the last page', () => {
    cy.visit('/?page=9');

    cy.location('search').should('eq', '?page=2');
    expectTitles(otherContests, 'Konkurs 02', 'Konkurs 01', 2);
  });
});

describe('album list', () => {
  beforeEach(() => {
    for (let index = 1; index <= COUNT; index++) {
      cy.seed('createAlbum', { title: numbered('Album', index), createdAt: createdAt(index) });
    }
  });

  it('restores search, sort and page from a shared link', () => {
    cy.visit('/gallery?q=album&sort=title&order=desc&page=2');

    cy.findByLabelText('Szukaj po nazwie').should('have.value', 'album');
    cy.findByLabelText('Sortowanie').should('have.value', 'titleDesc');
    cy.findByRole('button', { name: 'Strona 2' }).should('have.attr', 'aria-current', 'page');
    expectTitles(albums, 'Album 02', 'Album 01', 2);
  });

  it('pages through the albums and keeps the page on reload', () => {
    cy.visit('/gallery');
    expectTitles(albums, 'Album 12', 'Album 03', 10);

    cy.findByRole('button', { name: 'Następna strona' }).click();
    cy.location('search').should('eq', '?page=2');
    cy.reload();
    expectTitles(albums, 'Album 02', 'Album 01', 2);
  });
});
