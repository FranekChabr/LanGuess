'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TileWall } from '@/components/TileWall';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const validateForm = (): string | null => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      return 'Email jest wymagany';
    }
    if (email.length > 255) {
      return 'Email jest zbyt długi (maks. 255 znaków)';
    }
    if (!emailRegex.test(email)) {
      return 'Nieprawidłowy format email';
    }

    if (!password) {
      return 'Hasło jest wymagane';
    }
    if (password.length < 8) {
      return 'Hasło musi mieć minimum 8 znaków';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Hasło musi zawierać co najmniej jedną wielką literę';
    }
    if (!/\d/.test(password)) {
      return 'Hasło musi zawierać co najmniej jedną cyfrę';
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return 'Hasło musi zawierać co najmniej jeden znak specjalny';
    }

    if (isRegister && password !== confirmPassword) {
      return 'Hasła nie są takie same';
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);

    try {
      if (isRegister) {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || 'Błąd rejestracji');
          setIsLoading(false);
          return;
        }

        const result = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          setError('Konto utworzone, ale błąd logowania. Zaloguj się ręcznie.');
          setIsRegister(false);
          setIsLoading(false);
          return;
        }
      } else {
        const result = await signIn('credentials', {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          setError('Nieprawidłowy email lub hasło');
          setIsLoading(false);
          return;
        }
      }

      router.push('/welcome');
      router.refresh();
    } catch {
      setError('Wystąpił błąd. Spróbuj ponownie.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap min-h-screen bg-[#F5F9EE] font-sans text-[#1F2E10]">
      {/* LEFT: brand panel */}
      <div
        className="flex-[1_1_520px] min-w-0 min-h-[210px] sm:min-h-[380px] lg:min-h-[900px] relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #3A5A1E 0%, #233812 100%)' }}
      >
        <TileWall
          columns={5}
          count={70}
          step={11}
          offset={3}
          limeMod={8}
          limeRem={3}
          creamMod={11}
          creamRem={5}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(25,38,12,0.97) 0%, rgba(25,38,12,0.78) 42%, rgba(25,38,12,0.1) 80%)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 sm:gap-[22px] p-5 sm:p-12 text-center"
        >
          <img
            src="/redesign/logo.png"
            alt="LanGuess Logo"
            className="w-[82px] h-[82px] sm:w-[140px] sm:h-[140px] lg:w-[184px] lg:h-[184px] block object-contain drop-shadow-[0_18px_30px_rgba(0,0,0,0.4)]"
          />
          <div className="inline-flex items-center px-5 py-1.5 sm:px-[26px] sm:py-[10px] rounded-full bg-[#F5F9EE] font-display font-extrabold text-[20px] sm:text-[28px] tracking-[-0.02em] text-[#1F2E10]">
            LanGuess
          </div>
          <h2 className="mt-1 sm:mt-3 mb-0 max-w-[400px] font-display font-extrabold text-[22px] sm:text-[32px] lg:text-[40px] leading-[1.12] sm:leading-[1.08] tracking-[-0.02em] text-[#F5F9EE]">
            Wracasz do gry. Twoje wyniki czekają.
          </h2>
          <p className="hidden sm:block m-0 max-w-[360px] text-[17px] leading-[1.55] text-[#D6E6BC]">
            Zapisuj postępy i sprawdzaj, jak rośnie Twoja znajomość języków.
          </p>
        </motion.div>
      </div>

      {/* RIGHT: form */}
      <div className="flex-[1_1_560px] min-w-0 px-4 py-5 sm:px-14 sm:py-10 flex flex-col">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 py-2.5 px-1 text-[15px] font-bold text-[#3F5A20] hover:text-[#1F2E10] transition-colors"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Wróć
          </Link>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center gap-5 sm:gap-6 py-4 sm:py-6">
          <motion.form
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            onSubmit={handleSubmit}
            className="w-full max-w-[460px] p-6 sm:p-10 rounded-[24px] sm:rounded-[30px] bg-white shadow-[0_24px_60px_rgba(31,46,16,0.12)] border border-[#E4EDD5] flex flex-col gap-4 sm:gap-[22px]"
          >
            <div className="text-center">
              <h1 className="m-0 font-display font-extrabold text-[26px] sm:text-[32px] tracking-[-0.02em]">
                {isRegister ? 'Dołącz do LanGuess' : 'Witaj ponownie!'}
              </h1>
              <p className="mt-2 mb-0 text-[16px] text-[#4B6A28]">
                {isRegister
                  ? 'Załóż konto i zapisuj swoje postępy'
                  : 'Zaloguj się, aby kontynuować'}
              </p>
            </div>

            {error && (
              <div className="bg-[#FDE8E1] border border-[#E2573A]/40 text-[#7A2410] px-4 py-3 rounded-[16px] text-sm font-semibold text-center">
                {error}
              </div>
            )}

            <div className="flex gap-1.5 p-1.5 rounded-[18px] bg-[#EEF4E2]">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError('');
                }}
                className={`flex-1 h-[46px] border-0 rounded-[13px] text-[15px] font-bold cursor-pointer transition-all ${
                  !isRegister
                    ? 'bg-white text-[#1F2E10] shadow-[0_3px_10px_rgba(31,46,16,0.12)]'
                    : 'bg-transparent text-[#4B6A28] hover:text-[#1F2E10]'
                }`}
              >
                Logowanie
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError('');
                }}
                className={`flex-1 h-[46px] border-0 rounded-[13px] text-[15px] font-bold cursor-pointer transition-all ${
                  isRegister
                    ? 'bg-white text-[#1F2E10] shadow-[0_3px_10px_rgba(31,46,16,0.12)]'
                    : 'bg-transparent text-[#4B6A28] hover:text-[#1F2E10]'
                }`}
              >
                Rejestracja
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[14px] font-bold pl-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="Wpisz swój email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-[56px] px-5 rounded-[16px] border-2 border-[#DDE8CC] bg-[#FAFCF6] font-sans text-[16px] text-[#1F2E10] placeholder:text-[#5F7547] focus:outline-none focus:ring-[3px] focus:ring-[#8CC63F] focus:border-[#4B6A28]"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-[14px] font-bold pl-1">
                Hasło
              </label>
              <input
                id="password"
                type="password"
                placeholder="Min. 8 znaków, cyfra i znak spec."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-[56px] px-5 rounded-[16px] border-2 border-[#DDE8CC] bg-[#FAFCF6] font-sans text-[16px] text-[#1F2E10] placeholder:text-[#5F7547] focus:outline-none focus:ring-[3px] focus:ring-[#8CC63F] focus:border-[#4B6A28]"
              />
            </div>

            {isRegister && (
              <div className="flex flex-col gap-2">
                <label htmlFor="password2" className="text-[14px] font-bold pl-1">
                  Powtórz hasło
                </label>
                <input
                  id="password2"
                  type="password"
                  placeholder="Wpisz hasło ponownie"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full h-[56px] px-5 rounded-[16px] border-2 border-[#DDE8CC] bg-[#FAFCF6] font-sans text-[16px] text-[#1F2E10] placeholder:text-[#5F7547] focus:outline-none focus:ring-[3px] focus:ring-[#8CC63F] focus:border-[#4B6A28]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center justify-center gap-3 h-[58px] rounded-full bg-[#1F2E10] text-[#F5F9EE] text-[17px] font-bold shadow-[0_12px_28px_rgba(31,46,16,0.25)] hover:bg-[#2C4417] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isLoading
                ? 'Ładowanie...'
                : isRegister
                  ? 'Załóż konto'
                  : 'Zaloguj się'}
              {!isLoading && (
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#8CC63F"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              )}
            </button>

            <div className="text-center text-[15px] text-[#4B6A28]">
              Wolisz najpierw spróbować?{' '}
              <Link href="/welcome" className="font-bold text-[#1F2E10] underline">
                Graj jako gość
              </Link>
            </div>
          </motion.form>

          <div className="text-[14px] text-[#4B6A28]">
            Master Languages • Test Knowledge
          </div>
        </div>
      </div>
    </div>
  );
}
