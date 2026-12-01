export const CUSTOM_HAT_SLUG = 'custom-area-code-trucker-hat';
export const flagOptions = ['Pride flag', 'Trans flag'] as const;
export function validAreaCode(code: unknown): code is string {
  return typeof code === 'string' && /^[0-9]{3}$/.test(code);
}
