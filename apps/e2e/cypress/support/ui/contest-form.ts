import { dateTimeLocal } from './dates';

export interface ContestSchedule {
  submissionStart: number;
  submissionDeadline: number;
  votingStart: number;
  votingEnd: number;
}

export const contestForm = {
  fillSchedule(daysFromNow: ContestSchedule) {
    cy.findByLabelText('Rozpoczęcie zgłoszeń').type(dateTimeLocal(daysFromNow.submissionStart));
    cy.findByLabelText('Termin zgłoszeń').type(dateTimeLocal(daysFromNow.submissionDeadline));
    cy.findByLabelText('Rozpoczęcie głosowania').type(dateTimeLocal(daysFromNow.votingStart));
    cy.findByLabelText('Zakończenie głosowania').type(dateTimeLocal(daysFromNow.votingEnd));
  },
};
