const element = id => document.getElementById(id);
const form = element('auth-form');
const dialog = element('auth-dialog');
const password = element('password');
const nickname = element('nickname');
const email = element('email');
const errorText = element('auth-error');
const submit = element('auth-submit');
let registering = false;
let busy = false;
let auth;
let sdk;

function message(error) {
  const errors = {
    'auth/invalid-email': 'Revisa el correu electrònic.',
    'auth/email-already-in-use': 'Aquest correu ja té un compte. Prova d’iniciar sessió.',
    'auth/weak-password': 'Tria una contrasenya més llarga.',
    'auth/password-does-not-meet-requirements': 'La contrasenya ha de complir els requisits del projecte.',
    'auth/too-many-requests': 'Massa intents. Torna-ho a provar més tard.',
    'auth/network-request-failed': 'Revisa la connexió i torna-ho a provar.',
    'auth/operation-not-allowed': 'Cal activar el registre amb correu i contrasenya a Firebase.',
  };
  if (['auth/invalid-credential','auth/invalid-login-credentials','auth/wrong-password','auth/user-not-found'].includes(error.code)) {
    return 'El correu o la contrasenya són incorrectes.';
  }
  return errors[error.code] ?? 'No s’ha pogut accedir al compte. Torna-ho a provar.';
}

function setMode(create) {
  registering = create;
  element('nickname-field').hidden = !create;
  nickname.required = create;
  password.autocomplete = create ? 'new-password' : 'current-password';
  password.minLength = create ? 6 : 1;
  password.placeholder = create ? 'Mínim 6 caràcters' : '';
  password.value = '';
  errorText.textContent = '';
  submit.textContent = create ? 'Crea un compte' : 'Inicia sessió';
  element('auth-title').textContent = submit.textContent;
  element('auth-switch').textContent = create ? 'Ja tinc un compte' : 'Crea un compte';
}

function showUser(user) {
  element('login').hidden = Boolean(user);
  element('register').hidden = Boolean(user);
  element('logout').hidden = !user;
  element('profile').hidden = !user;
  element('profile').textContent = user?.displayName || 'Compte actiu';
  const name = element('name');
  if (user) name.value = user.displayName || name.value || 'Granger';
  else if (name.readOnly) name.value = '';
  name.readOnly = Boolean(user?.displayName);
  element('account').hidden = false;
  document.dispatchEvent(new Event('collect-account'));
}

function setBusy(value) {
  busy = value;
  for (const control of form.elements) control.disabled = value;
  element('logout').disabled = value;
}

export async function startAccounts(notice) {
  const response = await fetch('/firebase-config');
  if (!response.ok) throw new Error('Firebase');
  const config = await response.json();
  if (!config.apiKey) return;
  const [app, authModule] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js'),
  ]);
  sdk = authModule;
  auth = sdk.getAuth(app.initializeApp(config));
  auth.languageCode = 'ca';
  await auth.authStateReady();
  sdk.onAuthStateChanged(auth, user => {
    if (!busy) showUser(user);
  });

  function open(create) {
    setMode(create);
    nickname.value = element('name').value;
    dialog.showModal();
    (create ? nickname : email).focus();
  }
  element('login').onclick = () => open(false);
  element('register').onclick = () => open(true);
  element('auth-switch').onclick = () => setMode(!registering);
  element('auth-close').onclick = () => dialog.close();
  dialog.oncancel = event => { if (busy) event.preventDefault(); };
  dialog.onclose = () => form.reset();

  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    const displayName = nickname.value.trim();
    if (registering && !displayName) {
      errorText.textContent = 'Escriu el nom de jugador.';
      return;
    }
    setBusy(true);
    errorText.textContent = '';
    try {
      const signIn = registering ? sdk.createUserWithEmailAndPassword : sdk.signInWithEmailAndPassword;
      const { user } = await signIn(auth, email.value.trim(), password.value);
      if (registering) {
        try {
          await sdk.updateProfile(user, { displayName });
        } catch {
          notice('Compte creat. Escriu el nom de jugador al menú perquè no s’ha pogut desar.');
        }
      }
      showUser(user);
      dialog.close();
    } catch (error) {
      errorText.textContent = message(error);
      password.value = '';
    } finally {
      setBusy(false);
    }
  };
  element('logout').onclick = async () => {
    setBusy(true);
    try {
      await sdk.signOut(auth);
      showUser(null);
      element('name').value = '';
    } catch (error) {
      notice(message(error));
    } finally {
      setBusy(false);
    }
  };
}

export async function accountToken() {
  const user = auth?.currentUser;
  if (!user) return undefined;
  try {
    return await user.getIdToken();
  } catch (error) {
    throw new Error(message(error));
  }
}
