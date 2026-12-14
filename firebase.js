// Només exposem les opcions públiques de l’aplicació web.
export function webConfig(env) {
  const apiKey = env.FIREBASE_API_KEY;
  const projectId = env.FIREBASE_PROJECT_ID;
  const appId = env.FIREBASE_APP_ID;
  // La configuració web de Collect és pública. Un altre desplegament pot substituir-la en bloc.
  if (!apiKey && !projectId && !appId) {
    return {
      apiKey: 'AIzaSyD2jTpNTf_ch98Cpv3EXtS5L6BAU8xssqk',
      projectId: 'collect-18bac',
      appId: '1:628778267318:web:e3cb244335f2662737ac17',
      authDomain: 'collect-18bac.firebaseapp.com',
    };
  }
  if (!apiKey || !projectId || !appId) return {};
  return { apiKey, projectId, appId, authDomain: env.FIREBASE_AUTH_DOMAIN || projectId + '.firebaseapp.com' };
}

// Consultem el perfil a Firebase quan el jugador entra a una sala.
// El testimoni i el correu electrònic no formen part de l’estat de la partida.
export async function playerIdentity(config, token, guestName, request = fetch) {
  if (token === undefined) return { name: guestName };
  const invalid = { status: 401, code: 'error.session', error: 'La sessió no és vàlida. Torna a iniciar sessió.' };
  const unavailable = { status: 503, code: 'error.firebase', error: 'No s’ha pogut contactar amb Firebase. Torna-ho a provar.' };
  if (!config.apiKey) return unavailable;
  if (typeof token !== 'string' || !token) return invalid;
  try {
    const url = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(config.apiKey);
    const response = await request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [400,401].includes(response.status) ? invalid : unavailable;
    const { users } = await response.json();
    const user = users?.[0];
    if (!user?.localId || user.disabled) return invalid;
    const name = user.displayName?.trim().slice(0,20) || guestName;
    return { name, uid: user.localId };
  } catch {
    return unavailable;
  }
}
