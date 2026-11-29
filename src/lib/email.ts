const pattern = /^[A-Za-z0-9_%+'-]+(\.[A-Za-z0-9_%+'-]+)*@([A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export const invalidEmailMessage = "El correo no es válido";

export function isEmail(value: string) {
  return pattern.test(value.trim());
}
