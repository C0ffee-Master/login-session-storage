import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "El email es requerido" })
    .email({ message: "Formato de email inválido" }),
  password: z
    .string()
    .min(8, { message: "La contraseña debe tener al menos 8 caracteres" })
    .regex(/[A-Za-z]/, { message: "Debe contener al menos una letra" })
    .regex(/[0-9]/, { message: "Debe contener al menos un número" }),
});