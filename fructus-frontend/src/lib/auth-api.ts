const BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'fructus.auth.token';
const USERNAME_KEY = 'fructus.auth.username';
const GUEST_ID_KEY = 'fructus.auth.guestId';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUsername(): string | null {
  return localStorage.getItem(USERNAME_KEY);
}

export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USERNAME_KEY);
  // Навмисно НЕ видаляємо GUEST_ID_KEY — щоб гість міг повернутися
}

function saveAuth(token: string, username: string): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USERNAME_KEY, username);
}

// Login з username/password
export async function login(username: string, password: string): Promise<void> {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || 'Невірний логін або пароль');
  }
  const { token } = await res.json();
  saveAuth(token, username);
}

// Реєстрація нового акаунту
export async function register(username: string, password: string): Promise<void> {
  const res = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || 'Помилка реєстрації');
  }
  const { token } = await res.json();
  saveAuth(token, username);
}

// Демо акаунт (гість) — відновлює існуючого або створює нового
export async function loginAsDemo(): Promise<void> {
  const existingGuestId = localStorage.getItem(GUEST_ID_KEY);

  let res: Response;
  if (existingGuestId) {
    res = await fetch(`${BASE}/api/auth/guest/resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guestId: existingGuestId }),
    });
  } else {
    res = await fetch(`${BASE}/api/auth/guest`, { method: 'POST' });
  }

  if (!res.ok) throw new Error('Не вдалось увійти як демо');

  const { token, guestId } = await res.json();
  localStorage.setItem(GUEST_ID_KEY, guestId);
  saveAuth(token, 'Гість 🌱');
}

// Використовується в game-api.ts для Bearer токена.
// Якщо токена немає — кидає помилку, PrivateRoute перенаправить на /login.
export function getAuthToken(): string {
  const token = getStoredToken();
  if (!token) throw new Error('Not authenticated');
  return token;
}
