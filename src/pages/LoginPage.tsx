import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Coffee,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  FAVORITE_DRINKS,
  useAuth,
  type FavoriteDrink,
} from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { LottieCoffeeBadge } from '../components/LottieCoffeeBadge';
import {
  CoffeeSteam,
  FloatingParticles,
  KineticText,
  MorphingOrbs,
} from '../components/motion/MotionPrimitives';
import {
  MagneticButton,
  TiltCard,
} from '../components/motion/InteractiveEffects';

type AuthMode = 'signin' | 'signup' | 'reset';

const SCENES = [
  {
    id: 'roastery',
    src: '/src/assets/images/hero_anime_cafe_1798291419904.jpg',
    alt: 'KuroKissa late-night Tokyo coffee bar with warm pendant lights and sky-aqua reflections',
    headline: 'Obsidian roast, after midnight.',
    caption: 'Shibuya Counter · Open until 02:00 · Small-batch house roasts',
  },
  {
    id: 'screening',
    src: '/src/assets/images/event_anime_screening_1798291422259.jpg',
    alt: 'KuroKissa late-night screening lounge with warm lamps and projector glow',
    headline: 'Settle into the quiet lounge.',
    caption: 'Screening Booths · Fridays at 20:00 · Curated analog evenings',
  },
  {
    id: 'craft',
    src: '/src/assets/images/drink_yuzu_espresso_1798291419127.jpg',
    alt: 'Signature Yuzu Espresso Tonic served in ribbed glass with charred citrus peel',
    headline: 'Signature pours, remembered.',
    caption: 'Yuzu Espresso Tonic · Sky-Aqua Dirty Matcha · Express pickup',
  },
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function evaluatePassword(password: string): {
  score: number;
  label: string;
  barClass: string;
  textClass: string;
} {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length === 0) {
    return {
      score: 0,
      label: '',
      barClass: 'bg-dark-surface-container-highest',
      textClass: 'text-dark-outline',
    };
  }
  if (score <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barClass: 'bg-dark-error',
      textClass: 'text-dark-error',
    };
  }
  if (score === 2) {
    return {
      score: 2,
      label: 'Fair',
      barClass: 'bg-dark-primary-container',
      textClass: 'text-dark-primary',
    };
  }
  if (score === 3) {
    return {
      score: 3,
      label: 'Good',
      barClass: 'bg-dark-tertiary-container',
      textClass: 'text-dark-tertiary',
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barClass: 'bg-dark-secondary-container',
    textClass: 'text-dark-secondary',
  };
}

function getInitialMode(): AuthMode {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'signup' || hash === 'register' || hash === 'create') return 'signup';
  if (hash === 'reset' || hash === 'forgot') return 'reset';
  return 'signin';
}

export function LoginPage() {
  const { user, register, login, resetPassword, updateProfile, logout, deleteAccount } =
    useAuth();

  const [mode, setMode] = useState<AuthMode>(() => getInitialMode());
  const [sceneIndex, setSceneIndex] = useState(0);
  const [scenePaused, setScenePaused] = useState(false);

  // Shared form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [favoriteDrink, setFavoriteDrink] = useState<FavoriteDrink>(FAVORITE_DRINKS[0]);
  const [remember, setRemember] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  // Signed-in profile editing state
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDrink, setEditDrink] = useState<FavoriteDrink>(FAVORITE_DRINKS[0]);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || scenePaused) return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % SCENES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [scenePaused]);

  useEffect(() => {
    const onHash = () => setMode(getInitialMode());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditDrink(user.favoriteDrink);
      setEditing(false);
      setConfirmDelete(false);
      setEditError(null);
    }
  }, [user]);

  const strength = useMemo(() => evaluatePassword(password), [password]);
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const currentScene = SCENES[sceneIndex];

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setResetSuccess(false);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirm(false);
    const nextHash = next === 'signin' ? '#signin' : next === 'signup' ? '#signup' : '#reset';
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setResetSuccess(false);

    const trimmedEmail = email.trim();
    if (!EMAIL_RE.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    if (mode === 'signin') {
      if (password.length < 1) {
        setError('Enter your password.');
        return;
      }
      setSubmitting(true);
      await new Promise((r) => window.setTimeout(r, 260));
      const res = await login({ email: trimmedEmail, password, remember });
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error ?? 'Unable to sign in.');
      } else {
        setPassword('');
      }
      return;
    }

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!acceptTerms) {
        setError('Accept the local account notice to continue.');
        return;
      }
      setSubmitting(true);
      await new Promise((r) => window.setTimeout(r, 300));
      const res = await register({
        name,
        email: trimmedEmail,
        password,
        favoriteDrink,
        remember,
      });
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error ?? 'Unable to create account.');
      } else {
        setPassword('');
        setConfirmPassword('');
      }
      return;
    }

    // Password reset mode
    if (password.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    await new Promise((r) => window.setTimeout(r, 260));
    const res = await resetPassword({
      email: trimmedEmail,
      newPassword: password,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to reset password.');
      return;
    }
    setPassword('');
    setConfirmPassword('');
    setResetSuccess(true);
    setMode('signin');
    window.history.replaceState(null, '', '#signin');
  };

  const handleSaveProfile = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = updateProfile({ name: editName, favoriteDrink: editDrink });
    if (!res.ok) {
      setEditError(res.error ?? 'Could not save profile.');
      return;
    }
    setEditError(null);
    setEditing(false);
  };

  return (
    <main className="relative min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 items-stretch bg-dark-surface-container-lowest overflow-x-clip">
      {/* Left Full-Bleed Editorial Showcase */}
      <section
        aria-label="KuroKissa atmosphere showcase"
        onMouseEnter={() => setScenePaused(true)}
        onMouseLeave={() => setScenePaused(false)}
        className="relative lg:col-span-7 min-h-[340px] lg:min-h-screen overflow-hidden flex flex-col justify-between bg-dark-surface"
      >
        {/* Crossfading background scenes */}
        {SCENES.map((scene, idx) => (
          <div
            key={scene.id}
            aria-hidden={idx !== sceneIndex}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              idx === sceneIndex ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div
              className="w-full h-full transition-transform duration-[6500ms] ease-out"
              style={{
                transform: idx === sceneIndex ? 'scale(1.04)' : 'scale(1)',
              }}
            >
              <SafeImage
                src={scene.src}
                alt={scene.alt}
                className="w-full h-full"
                fallbackTitle="KuroKissa"
                zoomOnHover={false}
              />
            </div>
          </div>
        ))}

        {/* Measured contrast scrim + atmosphere */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-t from-[#0C0E12] via-[#0C0E12]/40 to-[#0C0E12]/65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-r from-[#0C0E12]/60 via-transparent to-[#0C0E12]/80 hidden lg:block"
        />
        <div className="relative z-[2]">
          <MorphingOrbs />
        </div>
        <div className="relative z-[2] hidden lg:block">
          <FloatingParticles />
        </div>

        {/* Top Wordmark */}
        <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 lg:px-14 pt-6 sm:pt-8 lg:pt-10">
          <a
            href="#signin"
            onClick={(e) => {
              e.preventDefault();
              switchMode('signin');
            }}
            className="inline-flex items-center gap-3 text-dark-on-surface logo-reveal whitespace-nowrap shrink-0 focus-visible:outline-2"
          >
            <Coffee className="w-6 h-6 text-dark-primary-container" aria-hidden="true" />
            <span className="font-display text-title-lg tracking-[0.14em] font-bold">
              KuroKissa
            </span>
          </a>
        </header>

        {/* Bottom Editorial Caption & Scene Controls */}
        <div className="relative z-10 px-6 sm:px-10 lg:px-14 pb-8 lg:pb-12 pt-16 flex flex-col gap-5 max-w-2xl">
          <CoffeeSteam className="self-start -mb-2 opacity-80 hidden sm:flex" />

          <div key={currentScene.id} className="flex flex-col gap-3">
            <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg lg:text-[44px] lg:leading-[52px] text-dark-on-surface text-balance type-3d-hero">
              <KineticText text={currentScene.headline} highlightLast />
            </h2>
            <p className="font-body text-body-md sm:text-body-lg text-dark-on-surface-variant text-pretty">
              {currentScene.caption}
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1" role="tablist" aria-label="Featured scenes">
            {SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={idx === sceneIndex}
                aria-label={`Show scene ${idx + 1}: ${scene.headline}`}
                onClick={() => setSceneIndex(idx)}
                className="group py-2 cursor-pointer focus-visible:outline-2"
              >
                <span
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    idx === sceneIndex
                      ? 'w-12 bg-dark-secondary-container'
                      : 'w-6 bg-dark-on-surface/30 group-hover:bg-dark-on-surface/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Right Auth Studio */}
      <section className="relative lg:col-span-5 flex flex-col justify-center bg-dark-surface-container-lowest px-6 sm:px-10 lg:px-12 py-10 lg:py-14 border-t lg:border-t-0 lg:border-l border-dark-outline-variant/40">
        <div className="w-full max-w-[440px] mx-auto flex flex-col gap-7">
          {user ? (
            /* Signed-in Member Pass */
            <div key="member-view" className="modal-enter flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-label-md text-dark-secondary">
                    Member account
                  </span>
                  <h1 className="font-display text-headline-lg-mobile sm:text-[32px] sm:leading-[38px] text-dark-on-surface">
                    Welcome, {user.name.split(' ')[0]}
                  </h1>
                </div>
                <LottieCoffeeBadge className="w-14 h-14 shrink-0" />
              </div>

              <TiltCard
                maxTilt={5}
                holographic
                className="rounded-xl border border-dark-secondary-container/50 liquid-glass p-6 flex flex-col gap-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-12 h-12 rounded-full bg-dark-primary-container text-dark-on-primary-container flex items-center justify-center font-display text-title-lg font-bold shrink-0 btn-3d-orange">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-headline text-title-lg text-dark-on-surface truncate">
                        {user.name}
                      </span>
                      <span className="font-body text-body-md text-dark-on-surface-variant truncate">
                        {user.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-5 border-t border-dark-outline-variant/50">
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-label-md text-dark-outline">
                      Member ID
                    </span>
                    <span className="font-mono text-body-lg text-dark-secondary tabular-nums">
                      {user.memberId}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-body text-label-md text-dark-outline">
                      Joined
                    </span>
                    <span className="font-mono text-body-lg text-dark-on-surface tabular-nums">
                      {user.joinedAt}
                    </span>
                  </div>
                  <div className="col-span-2 flex flex-col gap-1 pt-2">
                    <span className="font-body text-label-md text-dark-outline">
                      Usual order
                    </span>
                    <span className="font-body text-body-lg text-dark-primary">
                      {user.favoriteDrink}
                    </span>
                  </div>
                </div>
              </TiltCard>

              {editing ? (
                <form
                  onSubmit={handleSaveProfile}
                  className="modal-enter flex flex-col gap-4 pt-2 border-t border-dark-outline-variant/40"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="edit-name"
                      className="font-label text-label-md text-dark-on-surface-variant"
                    >
                      Display Name
                    </label>
                    <input
                      id="edit-name"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-lg bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant font-body text-body-md px-3.5 py-2.5 focus:border-dark-secondary-container focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-dark-on-surface-variant">
                      Usual Order
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {FAVORITE_DRINKS.map((drink) => (
                        <button
                          key={drink}
                          type="button"
                          onClick={() => setEditDrink(drink)}
                          className={`px-3 py-2 rounded-lg border text-left font-body text-label-md truncate transition-colors cursor-pointer ${
                            editDrink === drink
                              ? 'border-dark-secondary-container bg-dark-secondary-container/15 text-dark-secondary'
                              : 'border-dark-outline-variant/60 bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface'
                          }`}
                        >
                          {drink}
                        </button>
                      ))}
                    </div>
                  </div>

                  {editError && (
                    <p
                      role="alert"
                      className="flex items-center gap-2 text-dark-error font-body text-body-md"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{editError}</span>
                    </p>
                  )}

                  <div className="flex items-center gap-3 pt-1">
                    <MagneticButton
                      type="submit"
                      className="btn-3d-orange flex-1 py-2.5 px-4 rounded-lg bg-dark-primary-container text-dark-on-primary-container font-label text-label-lg cursor-pointer"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Save Changes</span>
                    </MagneticButton>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setEditName(user.name);
                        setEditDrink(user.favoriteDrink);
                        setEditError(null);
                      }}
                      className="py-2.5 px-4 rounded-lg border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface font-label text-label-md whitespace-nowrap cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-dark-secondary-container hover:text-dark-secondary font-label text-label-lg transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    <span>Edit Profile</span>
                  </button>

                  <MagneticButton
                    type="button"
                    onClick={logout}
                    className="btn-3d-orange w-full py-3 px-4 rounded-lg bg-dark-primary-container text-dark-on-primary-container font-label text-label-lg cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </MagneticButton>

                  <div className="pt-3 border-t border-dark-outline-variant/40 flex flex-col gap-2">
                    {confirmDelete ? (
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-body text-label-md text-dark-error">
                          Remove this local account?
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={deleteAccount}
                            className="px-3 py-1.5 rounded-md bg-dark-error-container text-dark-on-error-container font-label text-label-md cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(false)}
                            className="px-3 py-1.5 rounded-md text-dark-on-surface-variant hover:text-dark-on-surface font-label text-label-md cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="self-center inline-flex items-center gap-1.5 font-body text-label-md text-dark-outline hover:text-dark-error transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete account from this device</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <p className="text-center font-body text-label-md text-dark-outline">
                Saved locally in this browser · Passwords are never stored in plain text
              </p>
            </div>
          ) : (
            /* Auth Forms: Sign In / Create Account / Reset Password */
            <div className="flex flex-col gap-6">
              {/* Segmented switcher (hidden in reset mode) */}
              {mode !== 'reset' ? (
                <div
                  role="tablist"
                  aria-label="Account mode"
                  className="relative grid grid-cols-2 p-1 rounded-lg bg-dark-surface-container border border-dark-outline-variant/60"
                >
                  <div
                    aria-hidden="true"
                    className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-md bg-dark-secondary-container transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      transform:
                        mode === 'signin'
                          ? 'translateX(4px)'
                          : 'translateX(calc(100% + 4px))',
                    }}
                  />
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signin'}
                    onClick={() => switchMode('signin')}
                    className={`relative z-10 py-2.5 rounded-md font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                      mode === 'signin'
                        ? 'text-dark-on-secondary-container'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`relative z-10 py-2.5 rounded-md font-label text-label-lg whitespace-nowrap transition-colors cursor-pointer ${
                      mode === 'signup'
                        ? 'text-dark-on-secondary-container'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="self-start inline-flex items-center gap-1.5 font-label text-label-md text-dark-secondary hover:text-dark-on-surface transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back to sign in</span>
                </button>
              )}

              {/* Heading */}
              <div key={mode} className="text-reveal flex flex-col gap-1.5">
                <h1 className="font-display text-headline-lg-mobile sm:text-[34px] sm:leading-[40px] text-dark-on-surface text-balance">
                  {mode === 'signin'
                    ? 'Welcome back'
                    : mode === 'signup'
                      ? 'Create your account'
                      : 'Reset your password'}
                </h1>
                <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                  {mode === 'signin'
                    ? 'Sign in with your email and password to access your KuroKissa member pass.'
                    : mode === 'signup'
                      ? 'Join KuroKissa to keep your member pass and usual order saved on this device.'
                      : 'Enter your registered email and choose a new password.'}
                </p>
              </div>

              {resetSuccess && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-dark-secondary-container/10 border border-dark-secondary-container/50 text-dark-secondary font-body text-body-md"
                >
                  <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Password updated. Sign in with your new password below.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                {mode === 'signup' && (
                  <div className="flex flex-col gap-1.5 menu-slide-in">
                    <label
                      htmlFor="auth-name"
                      className="font-label text-label-md text-dark-on-surface-variant"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Kenji Sato"
                      className="w-full rounded-lg bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant/80 font-body text-body-md placeholder:text-dark-outline/70 px-3.5 py-2.5 focus:border-dark-secondary-container focus:outline-none transition-colors"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-email"
                    className="font-label text-label-md text-dark-on-surface-variant"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant/80 font-body text-body-md placeholder:text-dark-outline/70 px-3.5 py-2.5 focus:border-dark-secondary-container focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="auth-password"
                      className="font-label text-label-md text-dark-on-surface-variant"
                    >
                      {mode === 'reset' ? 'New Password' : 'Password'}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => switchMode('reset')}
                        className="font-body text-label-md text-dark-secondary hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={
                        mode === 'signin' ? 'current-password' : 'new-password'
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'signin'
                          ? 'Enter your password'
                          : 'At least 8 characters'
                      }
                      className="w-full rounded-lg bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant/80 font-body text-body-md placeholder:text-dark-outline/70 px-3.5 py-2.5 pr-11 focus:border-dark-secondary-container focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-dark-on-surface-variant hover:text-dark-secondary transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Password strength meter for signup / reset */}
                  {(mode === 'signup' || mode === 'reset') && password.length > 0 && (
                    <div className="flex flex-col gap-1.5 pt-1" aria-live="polite">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`h-1 rounded-full transition-colors duration-200 ${
                              step <= strength.score
                                ? strength.barClass
                                : 'bg-dark-surface-container-highest'
                            }`}
                          />
                        ))}
                      </div>
                      <span className={`font-body text-label-md ${strength.textClass}`}>
                        Strength: {strength.label}
                      </span>
                    </div>
                  )}
                </div>

                {(mode === 'signup' || mode === 'reset') && (
                  <div className="flex flex-col gap-1.5 menu-slide-in">
                    <label
                      htmlFor="auth-confirm"
                      className="font-label text-label-md text-dark-on-surface-variant"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="auth-confirm"
                        type={showConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-lg bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant/80 font-body text-body-md placeholder:text-dark-outline/70 px-3.5 py-2.5 pr-11 focus:border-dark-secondary-container focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        aria-label={
                          showConfirm ? 'Hide confirm password' : 'Show confirm password'
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-dark-on-surface-variant hover:text-dark-secondary transition-colors cursor-pointer"
                      >
                        {showConfirm ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    {confirmPassword.length > 0 && (
                      <span
                        className={`inline-flex items-center gap-1 font-body text-label-md ${
                          passwordsMatch ? 'text-dark-secondary' : 'text-dark-error'
                        }`}
                      >
                        {passwordsMatch ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Passwords match</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Passwords do not match</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>
                )}

                {mode === 'signup' && (
                  <div className="flex flex-col gap-1.5 pt-0.5 menu-slide-in">
                    <span className="font-label text-label-md text-dark-on-surface-variant">
                      Usual Drink
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {FAVORITE_DRINKS.map((drink) => (
                        <button
                          key={drink}
                          type="button"
                          onClick={() => setFavoriteDrink(drink)}
                          className={`px-3 py-2 rounded-lg border text-left font-body text-label-md truncate transition-colors cursor-pointer ${
                            favoriteDrink === drink
                              ? 'border-dark-secondary-container bg-dark-secondary-container/12 text-dark-secondary'
                              : 'border-dark-outline-variant/60 bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface'
                          }`}
                        >
                          {drink}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {mode === 'signin' && (
                  <label className="inline-flex items-center gap-2.5 pt-0.5 font-body text-body-md text-dark-on-surface-variant cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="w-4 h-4 rounded border-dark-outline-variant bg-dark-surface-container accent-dark-primary-container"
                    />
                    <span>Keep me signed in on this device</span>
                  </label>
                )}

                {mode === 'signup' && (
                  <div className="flex flex-col gap-2 pt-0.5">
                    <label className="inline-flex items-start gap-2.5 font-body text-label-md text-dark-on-surface-variant cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => setAcceptTerms(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-dark-outline-variant bg-dark-surface-container accent-dark-primary-container"
                      />
                      <span>
                        Save my account locally in this browser with a hashed password.
                      </span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 font-body text-label-md text-dark-on-surface-variant cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="w-4 h-4 rounded border-dark-outline-variant bg-dark-surface-container accent-dark-primary-container"
                      />
                      <span>Keep me signed in after closing this tab</span>
                    </label>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-dark-error-container/35 border border-dark-error/70 text-dark-error font-body text-body-md"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}

                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="btn-3d-orange mt-1 w-full py-3 px-5 rounded-lg bg-dark-primary-container text-dark-on-primary-container font-label text-label-lg hover:bg-dark-primary disabled:opacity-70 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Please wait</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {mode === 'signin'
                          ? 'Sign In'
                          : mode === 'signup'
                            ? 'Create Account'
                            : 'Update Password'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </MagneticButton>
              </form>

              <div className="pt-4 border-t border-dark-outline-variant/40 flex flex-col items-center gap-3 text-center">
                {mode === 'signin' ? (
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    New to KuroKissa?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="animated-underline font-label text-dark-secondary cursor-pointer"
                    >
                      Create an account
                    </button>
                  </p>
                ) : (
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="animated-underline font-label text-dark-secondary cursor-pointer"
                    >
                      Sign in
                    </button>
                  </p>
                )}

                <p className="font-body text-label-md text-dark-outline">
                  Local device accounts only · Salted SHA-256 password hashing
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
