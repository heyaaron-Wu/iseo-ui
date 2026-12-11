export interface ConditionalRule { group: HTMLFieldSetElement; controller: string; equals: string; }
export declare function mountConditionalForm(
  form: HTMLFormElement,
  options: { rules?: readonly ConditionalRule[]; onSubmit(data: FormData, submitter: HTMLElement | null): void }
): { refresh(): void; dispose(): void };
