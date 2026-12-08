/** El httpClient rechaza con HttpResponse ({ error: { message } }); la vista espera Error. */
export const toError = (error: any): Error => {
  if (error instanceof Error) return error;
  const message = error?.error?.message ?? error?.message ?? "Error inesperado";
  return new Error(String(message));
};
