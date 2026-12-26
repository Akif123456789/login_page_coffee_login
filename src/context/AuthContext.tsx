import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export const FAVORITE_DRINKS = [
  'Yuzu Espresso Tonic',
  'Sky-Aqua Dirty Matcha',
  'Black Sesame Cortado',
  'V60 Ethiopia Guji',
] as const;

export type FavoriteDrink = (typeof FAVORITE_DRINKS)[number];

export interface MemberProfile {
  id: string;
  memberId: string;
  name: string;
  email: string;
  favoriteDrink: FavoriteDrink;
  joinedAt: string;
}

interface StoredAccount extends MemberProfile {
  salt: string;
  passwordHash: string;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

const ACCOUNTS_KEY = 'kurokissa_accounts_v2';
const SESSION_KEY = 'kurokissa_session_v2';

function generateSalt(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  }
  // Fallback non-cryptographic mixing only if SubtleCrypto is unavailable.
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function makeMemberId(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) % 9000;
  }
  return `KK-${1000 + Math.abs(hash)}`;
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors.
  }
}

function toProfile(account: StoredAccount): MemberProfile {
  return {
    id: account.id,
    memberId: account.memberId,
    name: account.name,
    email: account.email,
    favoriteDrink: account.favoriteDrink,
    joinedAt: account.joinedAt,
  };
}

function loadInitialSession(): MemberProfile | null {
  try {
    const email =
      window.localStorage.getItem(SESSION_KEY) ??
      window.sessionStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const match = loadAccounts().find((a) => a.email === email);
    return match ? toProfile(match) : null;
  } catch {
    return null;
  }
}

function persistSession(email: string | null, remember: boolean) {
  try {
    window.localStorage.removeItem(SESSION_KEY);
    window.sessionStorage.removeItem(SESSION_KEY);
    if (!email) return;
    if (remember) {
      window.localStorage.setItem(SESSION_KEY, email);
    } else {
      window.sessionStorage.setItem(SESSION_KEY, email);
    }
  } catch {
    // Ignore storage errors.
  }
}

interface AuthContextValue {
  user: MemberProfile | null;
  accountCount: number;
  register: (input: {
    name: string;
    email: string;
    password: string;
    favoriteDrink: FavoriteDrink;
    remember: boolean;
  }) => Promise<AuthResult>;
  login: (input: {
    email: string;
    password: string;
    remember: boolean;
  }) => Promise<AuthResult>;
  resetPassword: (input: {
    email: string;
    newPassword: string;
  }) => Promise<AuthResult>;
  updateProfile: (input: {
    name: string;
    favoriteDrink: FavoriteDrink;
  }) => AuthResult;
  logout: () => void;
  deleteAccount: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<MemberProfile | null>(() => loadInitialSession());
  const [accountCount, setAccountCount] = useState<number>(() => loadAccounts().length);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const register = useCallback(
    async ({
      name,
      email,
      password,
      favoriteDrink,
      remember,
    }: {
      name: string;
      email: string;
      password: string;
      favoriteDrink: FavoriteDrink;
      remember: boolean;
    }): Promise<AuthResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const accounts = loadAccounts();
      if (accounts.some((a) => a.email === normalizedEmail)) {
        return {
          ok: false,
          error: 'An account with this email already exists on this device. Try signing in instead.',
        };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(password, salt);
      const account: StoredAccount = {
        id: `usr-${Date.now()}`,
        memberId: makeMemberId(normalizedEmail),
        name: name.trim(),
        email: normalizedEmail,
        favoriteDrink,
        joinedAt: new Date().toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        salt,
        passwordHash,
      };

      const nextAccounts = [...accounts, account];
      saveAccounts(nextAccounts);
      setAccountCount(nextAccounts.length);
      persistSession(account.email, remember);
      setUser(toProfile(account));
      showToast(`Account created — welcome, ${account.name}`);
      return { ok: true };
    },
    [showToast],
  );

  const login = useCallback(
    async ({
      email,
      password,
      remember,
    }: {
      email: string;
      password: string;
      remember: boolean;
    }): Promise<AuthResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const accounts = loadAccounts();
      const account = accounts.find((a) => a.email === normalizedEmail);
      if (!account) {
        return {
          ok: false,
          error: 'No account found for that email on this device. Create an account first.',
        };
      }
      const computed = await hashPassword(password, account.salt);
      if (computed !== account.passwordHash) {
        return {
          ok: false,
          error: 'Incorrect password. Please try again or reset your password.',
        };
      }
      persistSession(account.email, remember);
      setUser(toProfile(account));
      showToast(`Welcome back, ${account.name}`);
      return { ok: true };
    },
    [showToast],
  );

  const resetPassword = useCallback(
    async ({
      email,
      newPassword,
    }: {
      email: string;
      newPassword: string;
    }): Promise<AuthResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      const accounts = loadAccounts();
      const idx = accounts.findIndex((a) => a.email === normalizedEmail);
      if (idx === -1) {
        return {
          ok: false,
          error: 'We could not find an account with that email on this device.',
        };
      }
      const salt = generateSalt();
      const passwordHash = await hashPassword(newPassword, salt);
      const updated = accounts.map((a, i) =>
        i === idx ? { ...a, salt, passwordHash } : a,
      );
      saveAccounts(updated);
      showToast('Password updated. You can now sign in.');
      return { ok: true };
    },
    [showToast],
  );

  const updateProfile = useCallback(
    ({
      name,
      favoriteDrink,
    }: {
      name: string;
      favoriteDrink: FavoriteDrink;
    }): AuthResult => {
      if (!user) return { ok: false, error: 'You are not signed in.' };
      const cleanName = name.trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Display name must be at least 2 characters.' };
      }
      const accounts = loadAccounts();
      const nextAccounts = accounts.map((a) =>
        a.email === user.email ? { ...a, name: cleanName, favoriteDrink } : a,
      );
      saveAccounts(nextAccounts);
      const updatedProfile: MemberProfile = {
        ...user,
        name: cleanName,
        favoriteDrink,
      };
      setUser(updatedProfile);
      showToast('Profile saved');
      return { ok: true };
    },
    [user, showToast],
  );

  const logout = useCallback(() => {
    persistSession(null, false);
    setUser(null);
    showToast('Signed out');
  }, [showToast]);

  const deleteAccount = useCallback(() => {
    if (!user) return;
    const nextAccounts = loadAccounts().filter((a) => a.email !== user.email);
    saveAccounts(nextAccounts);
    setAccountCount(nextAccounts.length);
    persistSession(null, false);
    setUser(null);
    showToast('Account removed from this device');
  }, [user, showToast]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accountCount,
      register,
      login,
      resetPassword,
      updateProfile,
      logout,
      deleteAccount,
      toastMessage,
      showToast,
      dismissToast,
    }),
    [
      user,
      accountCount,
      register,
      login,
      resetPassword,
      updateProfile,
      logout,
      deleteAccount,
      toastMessage,
      showToast,
      dismissToast,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
