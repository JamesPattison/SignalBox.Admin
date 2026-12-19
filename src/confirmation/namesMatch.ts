/** Whether what was typed names the environment, ignoring letter case and surrounding spaces. */
export function namesMatch(typed: string, environmentName: string): boolean {
  return typed.trim().toLocaleLowerCase() === environmentName.trim().toLocaleLowerCase();
}
