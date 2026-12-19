/** Thrown when the person cancels an environment confirmation: nothing was sent, and nothing should be shown as an error. */
export class ConfirmationCancelledError extends Error {
  constructor() {
    super('The change was not confirmed.');
    this.name = 'ConfirmationCancelledError';
  }
}
