function section(heading: string) {
  return cy.findByRole('heading', { name: heading }).parent();
}

export const homePage = {
  currentContests: () => section('Aktualne'),
  otherContests: () => section('Wszystkie konkursy'),
  otherContestItems: () => section('Wszystkie konkursy').find('li:has(a[href^="/contest/"])'),
};
