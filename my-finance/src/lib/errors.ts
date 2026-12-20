const MESSAGES: Array<[RegExp, string]> = [
  [/invalid login credentials/i, 'El correo o la contraseña no son correctos.'],
  [/email not confirmed/i, 'Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.'],
  [/user already registered/i, 'Ya existe una cuenta con ese correo.'],
  [/password should be at least/i, 'La contraseña es demasiado corta.'],
  [/rate limit|too many/i, 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'],
  [/network|fetch/i, 'No hay conexión. Revisa tu internet e inténtalo de nuevo.'],
]

export function friendlyError(message: string): string {
  const hit = MESSAGES.find(([pattern]) => pattern.test(message))
  return hit ? hit[1] : 'Algo salió mal. Inténtalo de nuevo.'
}
