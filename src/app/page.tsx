'use client';

import { useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TileWall } from '@/components/TileWall';

export default function LandingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    router.prefetch('/login');
    router.prefetch('/welcome');
  }, [router]);

  const handleLoginClick = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      router.push('/login');
    }, 220);
  };

  const handleGuestPlay = async () => {
    if (isExiting) return;
    setIsExiting(true);
    if (session) {
      await signOut({ redirect: false });
    }
    setTimeout(() => {
      router.push('/welcome');
    }, 200);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={isExiting ? { opacity: 0, y: -10 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeInOut' }}
      className="flex flex-wrap min-h-screen bg-[#F5F9EE] font-sans text-[#1F2E10]"
    >
      {/* LEFT: message + calls to action */}
      <div className="flex-[1_1_600px] min-w-0 px-5 pt-5 pb-6 sm:px-12 sm:py-12 lg:px-[72px] lg:py-12 flex flex-col gap-5 sm:gap-8">
        <div className="flex items-center gap-3 sm:gap-[14px]">
          <img
            src="/redesign/logo.png"
            alt="LanGuess Logo"
            className="w-[42px] h-[42px] sm:w-[54px] sm:h-[54px] block object-contain"
          />
          <span className="font-display font-extrabold text-[22px] sm:text-[28px] tracking-[-0.02em] text-[#1F2E10]">
            Lan<span className="text-[#4B6A28]">Guess</span>
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1 flex flex-col justify-center gap-4 sm:gap-7 max-w-[580px]"
        >
          <h1 className="m-0 font-display font-extrabold text-[32px] sm:text-5xl lg:text-[68px] leading-[1.06] sm:leading-[1.02] tracking-[-0.025em] text-[#1F2E10]">
            Ćwicz języki.
            <br />
            <span className="text-[#4B6A28]">Zgadnij, zanim minie czas.</span>
          </h1>

          <p className="m-0 text-[15px] sm:text-[19px] leading-[1.5] sm:leading-[1.55] text-[#3F5A20] max-w-[470px]">
            Ucz się języków, baw się i rozwijaj swoje umiejętności!
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-[14px] mt-1">
            <button
              type="button"
              onClick={handleLoginClick}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-3 h-[50px] sm:h-[58px] px-6 sm:px-[30px] rounded-full bg-[#1F2E10] text-[#F5F9EE] text-[15px] sm:text-[17px] font-bold shadow-[0_12px_28px_rgba(31,46,16,0.25)] hover:bg-[#2C4417] active:scale-[0.98] transition-all cursor-pointer"
            >
              Zaloguj się / Zarejestruj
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
            </button>

            <button
              type="button"
              onClick={handleGuestPlay}
              className="w-full sm:w-auto inline-flex items-center justify-center h-[50px] sm:h-[58px] px-6 sm:px-[30px] rounded-full border-2 border-[#1F2E10] text-[#1F2E10] text-[15px] sm:text-[17px] font-bold bg-transparent hover:bg-[#E4F2CC]/60 transition-colors cursor-pointer"
            >
              Graj jako gość
            </button>
          </div>
        </motion.div>

        <div className="hidden sm:flex flex-wrap gap-x-9 gap-y-7 pt-7 border-t border-[#DDE8CC]">
          <div className="flex items-center gap-[14px]">
            <div className="w-[46px] h-[46px] rounded-[14px] bg-[#8CC63F] flex items-center justify-center shrink-0">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F2E10"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
              </svg>
            </div>
            <div>
              <div className="font-bold text-[15px]">Wiele języków</div>
              <div className="text-[13px] text-[#4B6A28] mt-0.5">Różne alfabety i pisma</div>
            </div>
          </div>

          <div className="flex items-center gap-[14px]">
            <div className="w-[46px] h-[46px] rounded-[14px] bg-[#8CC63F] flex items-center justify-center shrink-0">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F2E10"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
              </svg>
            </div>
            <div>
              <div className="font-bold text-[15px]">Szybka rozgrywka</div>
              <div className="text-[13px] text-[#4B6A28] mt-0.5">10 sekund na odpowiedź</div>
            </div>
          </div>

          <div className="flex items-center gap-[14px]">
            <div className="w-[46px] h-[46px] rounded-[14px] bg-[#8CC63F] flex items-center justify-center shrink-0">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F2E10"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 17l6-6 4 4 8-8" />
                <path d="M15 7h6v6" />
              </svg>
            </div>
            <div>
              <div className="font-bold text-[15px]">Śledzenie postępów</div>
              <div className="text-[13px] text-[#4B6A28] mt-0.5">Wyniki zapisane na koncie</div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT: alphabet wall + live quiz teaser */}
      <div
        className="flex-[1_1_640px] min-w-0 min-h-[380px] sm:min-h-[680px] lg:min-h-[900px] rounded-t-[28px] sm:rounded-none relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #3A5A1E 0%, #233812 100%)' }}
      >
        <TileWall
          columns={6}
          count={78}
          step={7}
          offset={0}
          limeMod={9}
          limeRem={4}
          creamMod={13}
          creamRem={6}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(25,38,12,0.96) 0%, rgba(25,38,12,0.7) 40%, rgba(25,38,12,0) 74%)',
          }}
        />

        {/* floating speech bubbles */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-[7%] top-[12%] px-6 py-[14px] rounded-[24px_24px_24px_6px] bg-[#8CC63F] text-[#1F2E10] font-display font-extrabold text-[28px] shadow-[0_14px_30px_rgba(0,0,0,0.3)]"
        >
          Hola
        </div>
        <div
          aria-hidden="true"
          className="hidden sm:block absolute right-[7%] top-[19%] px-6 py-[14px] rounded-[24px_24px_6px_24px] bg-[#F2B01E] text-[#1F2E10] font-scripts font-bold text-[28px] shadow-[0_14px_30px_rgba(0,0,0,0.3)]"
        >
          你好
        </div>
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-[9%] bottom-[12%] px-6 py-[14px] rounded-[24px_24px_24px_6px] bg-[#F5F9EE] text-[#2C4417] font-scripts font-bold text-[28px] shadow-[0_14px_30px_rgba(0,0,0,0.3)]"
        >
          مرحبا
        </div>
        <div
          aria-hidden="true"
          className="hidden sm:block absolute right-[8%] bottom-[10%] px-6 py-[14px] rounded-[24px_24px_6px_24px] bg-[#7C3AED] text-white font-display font-extrabold text-[28px] shadow-[0_14px_30px_rgba(0,0,0,0.3)]"
        >
          Cześć
        </div>

        <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="w-full max-w-[440px] mt-[36px] sm:mt-[60px] flex flex-col items-center gap-3 sm:gap-4 px-4 pb-5 sm:px-7 sm:pb-7 rounded-[24px] sm:rounded-[30px] bg-white shadow-[0_36px_90px_rgba(0,0,0,0.45)]"
          >
            <img
              src="/redesign/logo.png"
              alt=""
              className="w-[88px] h-[88px] -mt-[44px] sm:w-[124px] sm:h-[124px] sm:-mt-[62px] block object-contain drop-shadow-[0_10px_18px_rgba(31,46,16,0.3)]"
            />

            <div className="w-full h-2.5 sm:h-3 rounded-full bg-[#E8F0DA] overflow-hidden">
              <div className="w-[68%] h-full rounded-full bg-[#8CC63F]" />
            </div>

            <div className="text-[11px] sm:text-xs font-bold tracking-[0.16em] text-[#4B6A28]">
              JAKI TO JĘZYK?
            </div>

            <div
              lang="ko"
              className="font-scripts font-bold text-[20px] sm:text-[27px] leading-[1.3] text-center text-[#1F2E10]"
            >
              안녕하세요, 만나서 반갑습니다.
            </div>

            <div className="w-full grid grid-cols-2 gap-2 sm:gap-[10px] mt-1">
              <div className="flex items-center gap-2 sm:gap-[10px] h-[44px] sm:h-[52px] px-2.5 sm:px-3 rounded-[12px] sm:rounded-[14px] bg-[#F5F9EE] border-2 border-[#DDE8CC] font-semibold text-[13px] sm:text-[15px]">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#E4F2CC] text-[#2C4417] text-[12px] sm:text-[13px] font-bold flex items-center justify-center shrink-0">
                  A
                </span>
                Japoński
              </div>
              <div className="flex items-center gap-2 sm:gap-[10px] h-[44px] sm:h-[52px] px-2.5 sm:px-3 rounded-[12px] sm:rounded-[14px] bg-[#8CC63F] border-2 border-[#6FA32A] font-bold text-[13px] sm:text-[15px] text-[#1F2E10]">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#1F2E10] flex items-center justify-center shrink-0">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#8CC63F"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                Koreański
              </div>
              <div className="flex items-center gap-2 sm:gap-[10px] h-[44px] sm:h-[52px] px-2.5 sm:px-3 rounded-[12px] sm:rounded-[14px] bg-[#F5F9EE] border-2 border-[#DDE8CC] font-semibold text-[13px] sm:text-[15px]">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#E4F2CC] text-[#2C4417] text-[12px] sm:text-[13px] font-bold flex items-center justify-center shrink-0">
                  C
                </span>
                Chiński
              </div>
              <div className="flex items-center gap-2 sm:gap-[10px] h-[44px] sm:h-[52px] px-2.5 sm:px-3 rounded-[12px] sm:rounded-[14px] bg-[#F5F9EE] border-2 border-[#DDE8CC] font-semibold text-[13px] sm:text-[15px]">
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-[#E4F2CC] text-[#2C4417] text-[12px] sm:text-[13px] font-bold flex items-center justify-center shrink-0">
                  D
                </span>
                Tajski
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
