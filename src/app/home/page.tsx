'use client';

import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { TileWall } from '@/components/TileWall';

interface UserStats {
  totalXp: number;
  level: number;
  currentXp: number;
  xpForNextLevel: number;
  gamesPlayed: number;
}

export default function HomePage() {
  const { data: session, status } = useSession();
  const isLoggedIn = status === 'authenticated' && !!session?.user;
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    if (isLoggedIn) {
      fetch('/api/user/stats')
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setStats(data);
          }
        })
        .catch(console.error);
    }
  }, [isLoggedIn]);

  const userLevel = stats?.level ?? 1;
  const currentXP = stats?.currentXp ?? 0;
  const xpForNextLevel = stats?.xpForNextLevel ?? 100;
  const progressPercentage =
    xpForNextLevel > 0 ? Math.min(100, (currentXP / xpForNextLevel) * 100) : 0;
  const displayName =
    session?.user?.name || session?.user?.email?.split('@')[0] || 'User';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="flex flex-wrap min-h-screen bg-[#F5F9EE] font-sans text-[#1F2E10]"
    >
      {/* SIDEBAR */}
      <aside
        className="w-full lg:w-[300px] lg:flex-[0_0_300px] min-w-0 min-h-0 lg:min-h-screen relative overflow-hidden"
        style={{ background: 'linear-gradient(170deg, #3A5A1E 0%, #233812 100%)' }}
      >
        <TileWall columns={3} count={42} step={5} offset={1} compact />

        <div className="relative z-10 h-full flex flex-col justify-between items-center px-4 py-5 lg:px-6 lg:pt-9 lg:pb-7 gap-4 lg:gap-6">
          <div className="flex flex-row lg:flex-col items-center gap-3 lg:gap-4">
            <img
              src="/redesign/logo.png"
              alt="LanGuess Logo"
              className="w-[52px] h-[52px] lg:w-[132px] lg:h-[132px] block object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)]"
            />
            <div className="inline-flex items-center px-4 py-1.5 lg:px-6 lg:py-[9px] rounded-full bg-[#F5F9EE] font-display font-extrabold text-[18px] lg:text-[24px] tracking-[-0.02em] text-[#1F2E10]">
              LanGuess
            </div>
          </div>

          {isLoggedIn ? (
            <div className="w-full flex flex-col gap-3.5 p-4 rounded-[24px] bg-[#F5F9EE] shadow-[0_18px_40px_rgba(0,0,0,0.3)]">
              <div className="flex items-center gap-3.5">
                <div className="flex-none w-[54px] h-[54px] rounded-full bg-[#8CC63F] overflow-hidden flex items-center justify-center border-2 border-[#6FA32A]">
                  {session.user.image ? (
                    <img
                      src={session.user.image}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display font-bold text-[22px] text-[#1F2E10]">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-[16px] text-[#1F2E10] truncate">
                    {displayName}
                  </div>
                  <div className="text-[13px] text-[#4B6A28] mt-0.5">
                    Poziom {userLevel} • {currentXP} XP
                  </div>
                </div>
              </div>

              <div>
                <div className="w-full h-2 rounded-full bg-[#DDE8CC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8CC63F] transition-all duration-500"
                    style={{ width: `${Math.max(3, progressPercentage)}%` }}
                  />
                </div>
                <div className="text-[11px] font-semibold text-[#4B6A28] mt-1.5 text-center">
                  {currentXP} / {xpForNextLevel} XP do poziomu {userLevel + 1}
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  href="/profile"
                  className="flex-1 h-10 rounded-full bg-[#1F2E10] text-[#F5F9EE] text-[13px] font-bold flex items-center justify-center hover:bg-[#2C4417] transition-colors"
                >
                  Profil
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="flex-1 h-10 rounded-full border-2 border-[#DDE8CC] bg-white text-[#3F5A20] text-[13px] font-bold hover:border-[#4B6A28] transition-colors cursor-pointer"
                >
                  Wyloguj
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/login"
              className="w-full flex items-center gap-[14px] px-[18px] py-4 rounded-[24px] bg-[#F5F9EE] shadow-[0_18px_40px_rgba(0,0,0,0.3)] hover:-translate-y-0.5 transition-transform"
            >
              <div className="flex-none w-[54px] h-[54px] rounded-full bg-[#DDE8CC] flex items-center justify-center">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#4B6A28"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-[16px] text-[#1F2E10]">Guest</div>
                <div className="text-[13px] leading-[1.35] text-[#4B6A28] mt-0.5">
                  Zaloguj się żeby odkryć więcej
                </div>
              </div>
            </Link>
          )}
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-[1_1_640px] min-w-0 px-4 py-5 sm:px-12 lg:px-16 lg:pt-16 lg:pb-12 flex flex-col gap-5 sm:gap-11">
        <div className="flex flex-col gap-1.5 sm:gap-3">
          <h1 className="m-0 font-display font-extrabold text-[28px] sm:text-[54px] leading-[1.06] sm:leading-[1.05] tracking-[-0.025em] text-[#1F2E10]">
            Wybierz tryb gry
          </h1>
          <p className="m-0 text-[15px] sm:text-[19px] text-[#3F5A20]">
            Testuj swoją znajomość języków
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-6">
          {/* Noob */}
          <Link
            href="/game?level=easy"
            className="sm:flex-[1_1_260px] min-w-0 flex flex-row sm:flex-col items-center gap-3.5 sm:gap-[14px] p-3.5 sm:px-6 sm:pt-8 sm:pb-7 rounded-[22px] sm:rounded-[30px] bg-white border-[3px] border-[#8CC63F] shadow-[0_12px_28px_rgba(111,163,42,0.16)] sm:shadow-[0_18px_40px_rgba(111,163,42,0.18)] hover:-translate-y-1 transition-transform group"
          >
            <img
              src="/redesign/noob.jpg"
              alt="Tryb Noob"
              className="w-[68px] h-[68px] sm:w-[176px] sm:h-[176px] rounded-full object-cover block bg-[#EEF7DD] border-2 sm:border-4 border-[#EEF7DD] group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col items-start sm:items-center gap-1 sm:gap-[14px]">
              <div className="flex gap-1 sm:gap-[5px]" aria-hidden="true">
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#8CC63F]" />
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#E4EDD5]" />
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#E4EDD5]" />
              </div>
              <div className="font-display font-extrabold text-[21px] sm:text-[32px] leading-tight tracking-[-0.02em] text-[#3F6B10]">
                Noob
              </div>
              <div className="text-left sm:text-center text-[13px] sm:text-[16px] leading-[1.35] sm:leading-[1.5] text-[#2F3F1F] sm:max-w-[240px]">
                Podstawowe zdania. Dobre na rozgrzewkę.
              </div>
            </div>
            <div className="sm:mt-auto inline-flex items-center justify-center gap-2.5 w-10 h-10 sm:w-auto sm:h-12 sm:px-6 rounded-full bg-[#8CC63F] text-[#1F2E10] font-bold text-[16px] group-hover:bg-[#7DB832] transition-colors shrink-0">
              <span className="hidden sm:inline">Zagraj</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F2E10"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>
          </Link>

          {/* Intermediate */}
          <Link
            href="/game?level=intermediate"
            className="sm:flex-[1_1_260px] min-w-0 flex flex-row sm:flex-col items-center gap-3.5 sm:gap-[14px] p-3.5 sm:px-6 sm:pt-8 sm:pb-7 rounded-[22px] sm:rounded-[30px] bg-white border-[3px] border-[#F2B01E] shadow-[0_12px_28px_rgba(242,176,30,0.18)] sm:shadow-[0_18px_40px_rgba(242,176,30,0.2)] hover:-translate-y-1 transition-transform group"
          >
            <img
              src="/redesign/intermediate.jpg"
              alt="Tryb Intermediate"
              className="w-[68px] h-[68px] sm:w-[176px] sm:h-[176px] rounded-full object-cover block bg-[#FEF3D6] border-2 sm:border-4 border-[#FEF3D6] group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col items-start sm:items-center gap-1 sm:gap-[14px]">
              <div className="flex gap-1 sm:gap-[5px]" aria-hidden="true">
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#F2B01E]" />
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#F2B01E]" />
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#E4EDD5]" />
              </div>
              <div className="font-display font-extrabold text-[21px] sm:text-[32px] leading-tight tracking-[-0.02em] text-[#9A5B00]">
                Intermediate
              </div>
              <div className="text-left sm:text-center text-[13px] sm:text-[16px] leading-[1.35] sm:leading-[1.5] text-[#2F3F1F] sm:max-w-[240px]">
                Mniej znane języki. Wymaga skupienia.
              </div>
            </div>
            <div className="sm:mt-auto inline-flex items-center justify-center gap-2.5 w-10 h-10 sm:w-auto sm:h-12 sm:px-6 rounded-full bg-[#F2B01E] text-[#1F2E10] font-bold text-[16px] group-hover:bg-[#E0A114] transition-colors shrink-0">
              <span className="hidden sm:inline">Zagraj</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F2E10"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>
          </Link>

          {/* Expert */}
          <Link
            href="/game?level=expert"
            className="sm:flex-[1_1_260px] min-w-0 flex flex-row sm:flex-col items-center gap-3.5 sm:gap-[14px] p-3.5 sm:px-6 sm:pt-8 sm:pb-7 rounded-[22px] sm:rounded-[30px] bg-white border-[3px] border-[#A78BFA] shadow-[0_12px_28px_rgba(124,58,237,0.18)] sm:shadow-[0_18px_40px_rgba(124,58,237,0.2)] hover:-translate-y-1 transition-transform group"
          >
            <img
              src="/redesign/expert.jpg"
              alt="Tryb Expert"
              className="w-[68px] h-[68px] sm:w-[176px] sm:h-[176px] rounded-full object-cover block bg-[#EDE9FE] border-2 sm:border-4 border-[#EDE9FE] group-hover:scale-105 transition-transform shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col items-start sm:items-center gap-1 sm:gap-[14px]">
              <div className="flex gap-1 sm:gap-[5px]" aria-hidden="true">
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#7C3AED]" />
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#7C3AED]" />
                <span className="w-4 sm:w-[26px] h-1.5 sm:h-2 rounded-full bg-[#7C3AED]" />
              </div>
              <div className="font-display font-extrabold text-[21px] sm:text-[32px] leading-tight tracking-[-0.02em] text-[#6D28D9]">
                Expert
              </div>
              <div className="text-left sm:text-center text-[13px] sm:text-[16px] leading-[1.35] sm:leading-[1.5] text-[#2F3F1F] sm:max-w-[240px]">
                Tylko dla poliglotów. Egzotyczne alfabety.
              </div>
            </div>
            <div className="sm:mt-auto inline-flex items-center justify-center gap-2.5 w-10 h-10 sm:w-auto sm:h-12 sm:px-6 rounded-full bg-[#7C3AED] text-white font-bold text-[16px] group-hover:bg-[#6D28D9] transition-colors shrink-0">
              <span className="hidden sm:inline">Zagraj</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </div>
          </Link>
        </div>

        {/* how it works */}
        <div className="flex flex-wrap gap-x-8 gap-y-5 px-7 py-6 rounded-[26px] bg-[#EAF2DC]">
          <div className="flex-[1_1_220px] flex items-center gap-[14px]">
            <div className="flex-none w-11 h-11 rounded-[14px] bg-[#1F2E10] text-[#8CC63F] font-display font-extrabold text-[20px] flex items-center justify-center">
              1
            </div>
            <div>
              <div className="font-bold text-[15px]">Czytasz zdanie</div>
              <div className="text-[13px] text-[#3F5A20] mt-0.5">
                Napisane w nieznanym piśmie
              </div>
            </div>
          </div>

          <div className="flex-[1_1_220px] flex items-center gap-[14px]">
            <div className="flex-none w-11 h-11 rounded-[14px] bg-[#1F2E10] text-[#8CC63F] font-display font-extrabold text-[20px] flex items-center justify-center">
              2
            </div>
            <div>
              <div className="font-bold text-[15px]">Wybierasz język</div>
              <div className="text-[13px] text-[#3F5A20] mt-0.5">
                Cztery odpowiedzi, jedna dobra
              </div>
            </div>
          </div>

          <div className="flex-[1_1_220px] flex items-center gap-[14px]">
            <div className="flex-none w-11 h-11 rounded-[14px] bg-[#1F2E10] text-[#8CC63F] font-display font-extrabold text-[20px] flex items-center justify-center">
              3
            </div>
            <div>
              <div className="font-bold text-[15px]">Gonisz czas</div>
              <div className="text-[13px] text-[#3F5A20] mt-0.5">
                10 sekund na każde zdanie
              </div>
            </div>
          </div>
        </div>
      </main>
    </motion.div>
  );
}
