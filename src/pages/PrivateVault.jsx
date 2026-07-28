import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { vaultInfoItems, VAULT_PASSWORD } from "../utils/utils";

const STORAGE_KEY = "private-vault-state";
const LOCKOUT_DURATION = 24 * 60 * 60 * 1000;
const UNLOCK_DURATION = 24 * 60 * 60 * 1000;
const MAX_ATTEMPTS = 3;

function getStoredState() {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function setStoredState(state) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function isLockoutActive(state) {
  if (!state?.lockedUntil) return false;
  return Date.now() < state.lockedUntil;
}

function getRemainingLockoutTime(lockedUntil) {
  const remaining = Math.max(0, lockedUntil - Date.now());
  const hours = Math.ceil(remaining / (1000 * 60 * 60));
  return hours;
}

export default function PrivateVault() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutHours, setLockoutHours] = useState(24);
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedItem, setCopiedItem] = useState("");

  useEffect(() => {
    const savedState = getStoredState();

    if (savedState?.isUnlocked && savedState.unlockedAt) {
      const unlockedExpiresAt = savedState.unlockedAt + UNLOCK_DURATION;
      if (Date.now() < unlockedExpiresAt) {
        setIsUnlocked(true);
        setAttempts(savedState.attempts || 0);
        return;
      }
    }

    if (savedState?.lockedUntil && isLockoutActive(savedState)) {
      setIsLocked(true);
      setLockoutHours(getRemainingLockoutTime(savedState.lockedUntil));
      return;
    }

    setStoredState({ attempts: savedState?.attempts || 0, isUnlocked: false, lockedUntil: null, unlockedAt: null });
    setAttempts(savedState?.attempts || 0);
    setIsLocked(false);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isLocked) return;

    if (password === VAULT_PASSWORD) {
      const nextState = {
        attempts: 0,
        isUnlocked: true,
        lockedUntil: null,
        unlockedAt: Date.now(),
      };
      setStoredState(nextState);
      setIsUnlocked(true);
      setAttempts(0);
      setPassword("");
      setErrorMessage("");
      return;
    }

    const nextAttempts = attempts + 1;
    if (nextAttempts >= MAX_ATTEMPTS) {
      const lockedUntil = Date.now() + LOCKOUT_DURATION;
      const nextState = {
        attempts: nextAttempts,
        isUnlocked: false,
        lockedUntil,
      };
      setStoredState(nextState);
      setAttempts(nextAttempts);
      setIsLocked(true);
      setLockoutHours(24);
      setPassword("");
      setErrorMessage("Too many incorrect attempts. Access is temporarily blocked.");
      return;
    }

    const nextState = { attempts: nextAttempts, isUnlocked: false, lockedUntil: null };
    setStoredState(nextState);
    setAttempts(nextAttempts);
    setPassword("");
    setErrorMessage("Wrong password. Please try again.");
  };

  const remainingAttempts = useMemo(() => Math.max(0, MAX_ATTEMPTS - attempts), [attempts]);

  const handleCopy = async (value, name) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedItem(name);
      setTimeout(() => setCopiedItem(""), 1500);
    } catch {
      setErrorMessage("Unable to copy. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-surface-50 px-6 py-20 text-surface-900 dark:bg-surface-950 dark:text-surface-100">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-primary-600">
              Private Vault
            </p>
            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Secure information vault</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-full border border-surface-300 px-4 py-2 text-sm font-medium transition hover:border-primary-500 hover:text-primary-600 dark:border-surface-700"
          >
            Go Back
          </button>
        </div>

        <div className="rounded-3xl border border-surface-200 bg-white p-8 shadow-sm dark:border-surface-800 dark:bg-surface-900">
          <h2 className="text-xl font-semibold">Protected content</h2>
          <p className="mt-2 text-sm text-surface-500 dark:text-surface-400">
            This page is password protected and only visible after the correct passcode is entered.
          </p>

          {isUnlocked ? (
            <div className="mt-8 flex flex-col gap-4">
              {vaultInfoItems.map((item, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 p-4 shadow-sm hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 transform transition-all duration-150 hover:-translate-y-0.5 flex items-start justify-between gap-4"
                  role="group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-600 mb-1">
                      {item.name}
                    </p>
                    <p className="text-sm break-words text-surface-700 dark:text-surface-300">
                      {item.data}
                    </p>
                  </div>
                  <div className="flex-shrink-0 self-center">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.data, item.name)}
                      className="rounded-full border border-surface-300 px-3 py-1.5 text-xs font-semibold transition hover:border-primary-500 hover:text-primary-600 dark:border-surface-700 hover:bg-surface-100 dark:hover:bg-surface-800"
                      aria-label={`Copy ${item.name}`}
                    >
                      {copiedItem === item.name ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-surface-300 p-6 text-sm text-surface-500 dark:border-surface-700 dark:text-surface-400">
              Unlock the vault to reveal the secured information.
            </div>
          )}
        </div>
      </div>

      {!isUnlocked && !isLocked ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-surface-200 bg-white p-8 shadow-2xl dark:border-surface-800 dark:bg-surface-900">
            <h2 className="text-xl font-semibold">Access required</h2>
            <p className="mt-2 text-sm text-surface-500 dark:text-surface-400">
              Enter the password to view the protected content.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Enter password"
                className="rounded-2xl border border-surface-300 bg-surface-50 px-4 py-3 outline-none ring-0 focus:border-primary-500 dark:border-surface-700 dark:bg-surface-950"
              />
              <button
                type="submit"
                className="rounded-2xl bg-primary-600 px-4 py-3 font-semibold text-white transition hover:bg-primary-700"
              >
                Unlock vault
              </button>
            </form>
            {errorMessage ? (
              <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                {errorMessage}
              </p>
            ) : null}
            <p className="mt-4 text-sm text-surface-500 dark:text-surface-400">
              {remainingAttempts > 0
                ? `You have ${remainingAttempts} attempt${remainingAttempts > 1 ? "s" : ""} remaining.`
                : "You have no attempts remaining until the lockout expires."}
            </p>
          </div>
        </div>
      ) : null}

      {isLocked ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-red-200 bg-red-50 p-8 shadow-2xl dark:border-red-900/60 dark:bg-red-950/30">
            <h2 className="text-xl font-semibold text-red-700 dark:text-red-400">Access temporarily blocked</h2>
            <p className="mt-2 text-sm text-red-700/80 dark:text-red-300/80">
              Too many incorrect attempts were entered. Please wait about {lockoutHours} hour{lockoutHours > 1 ? "s" : ""} before trying again.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
