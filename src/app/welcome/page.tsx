'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { TileWall } from '@/components/TileWall';

const GREETING_BUBBLES = [
  {
    text: 'Hola',
    bg: '#8CC63F',
    fg: '#1F2E10',
    radius: '24px 24px 24px 6px',
    pos: 'left-[6%] top-[10%]',
    delay: 0.1,
    floatY: -8,
    fontClass: 'font-display font-extrabold',
  },
  {
    text: '你好',
    bg: '#F2B01E',
    fg: '#1F2E10',
    radius: '24px 24px 6px 24px',
    pos: 'right-[7%] top-[13%]',
    delay: 0.2,
    floatY: 8,
    fontClass: 'font-scripts font-bold',
  },
  {
    text: 'Bonjour',
    bg: '#F5F9EE',
    fg: '#2C4417',
    radius: '24px 24px 24px 6px',
    pos: 'left-[14%] top-[28%] hidden md:block',
    delay: 0.3,
    floatY: -6,
    fontClass: 'font-display font-extrabold',
  },
  {
    text: 'こんにちは',
    bg: '#8CC63F',
    fg: '#1F2E10',
    radius: '24px 24px 6px 24px',
    pos: 'right-[12%] top-[33%] hidden md:block',
    delay: 0.35,
    floatY: 7,
    fontClass: 'font-scripts font-bold',
  },
  {
    text: 'مرحبا',
    bg: '#F5F9EE',
    fg: '#2C4417',
    radius: '24px 24px 24px 6px',
    pos: 'left-[8%] bottom-[14%]',
    delay: 0.25,
    floatY: 8,
    fontClass: 'font-scripts font-bold',
  },
  {
    text: 'Cześć',
    bg: '#7C3AED',
    fg: '#FFFFFF',
    radius: '24px 24px 6px 24px',
    pos: 'right-[8%] bottom-[12%]',
    delay: 0.15,
    floatY: -8,
    fontClass: 'font-display font-extrabold',
  },
  {
    text: '안녕하세요',
    bg: '#F2B01E',
    fg: '#1F2E10',
    radius: '24px 24px 24px 6px',
    pos: 'left-[16%] bottom-[30%] hidden lg:block',
    delay: 0.4,
    floatY: -7,
    fontClass: 'font-scripts font-bold',
  },
  {
    text: 'Hallo',
    bg: '#7C3AED',
    fg: '#FFFFFF',
    radius: '24px 24px 6px 24px',
    pos: 'right-[15%] bottom-[29%] hidden lg:block',
    delay: 0.45,
    floatY: 6,
    fontClass: 'font-display font-extrabold',
  },
];

export default function WelcomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isExiting, setIsExiting] = useState(false);

  const isLoggedIn = status === 'authenticated' && !!session?.user;
  const displayName =
    session?.user?.name || session?.user?.email?.split('@')[0] || '';

  useEffect(() => {
    router.prefetch('/home');

    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 2700);

    const navTimer = setTimeout(() => {
      router.push('/home');
    }, 3050);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(navTimer);
    };
  }, [router]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={isExiting ? { opacity: 0, scale: 0.985 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center p-6 font-sans"
      style={{ background: 'linear-gradient(160deg, #3A5A1E 0%, #233812 100%)' }}
    >
      <TileWall
        columns={10}
        count={90}
        step={7}
        offset={0}
        limeMod={9}
        limeRem={4}
        creamMod={13}
        creamRem={6}
      />

      {/* Radial vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(25,38,12,0.94) 0%, rgba(25,38,12,0.68) 44%, rgba(25,38,12,0.12) 82%)',
        }}
      />

      {/* Floating greeting speech bubbles */}
      {GREETING_BUBBLES.map((b, idx) => (
        <motion.div
          key={idx}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.75, y: 12 }}
          animate={{
            opacity: 1,
            scale: 1,
            y: [0, b.floatY, 0],
          }}
          transition={{
            opacity: { duration: 0.4, delay: b.delay },
            scale: { duration: 0.45, delay: b.delay, ease: 'backOut' },
            y: {
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: b.delay + 0.3,
            },
          }}
          className={`absolute ${b.pos} px-4 py-2 sm:px-6 sm:py-[14px] text-[18px] sm:text-[26px] shadow-[0_14px_30px_rgba(0,0,0,0.3)] select-none pointer-events-none ${b.fontClass}`}
          style={{
            backgroundColor: b.bg,
            color: b.fg,
            borderRadius: b.radius,
          }}
        >
          {b.text}
        </motion.div>
      ))}

      {/* Center welcome card */}
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-[440px] flex flex-col items-center text-center gap-4 sm:gap-5 px-6 pb-7 pt-3 sm:px-8 sm:pb-8 sm:pt-4 rounded-[26px] sm:rounded-[32px] bg-[#F5F9EE] shadow-[0_36px_90px_rgba(0,0,0,0.45)]"
      >
        <motion.img
          src="/redesign/logo.png"
          alt="LanGuess Logo"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="w-[96px] h-[96px] -mt-[48px] sm:w-[128px] sm:h-[128px] sm:-mt-[64px] block object-contain drop-shadow-[0_12px_20px_rgba(31,46,16,0.3)]"
        />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E4F2CC] text-[#2C4417] text-xs font-bold tracking-[0.14em] uppercase">
          <span className="w-2 h-2 rounded-full bg-[#6FA32A]" />
          {isLoggedIn ? 'Miło Cię widzieć' : 'Tryb gościa'}
        </div>

        <h1 className="m-0 font-display font-extrabold text-3xl sm:text-[38px] leading-[1.08] tracking-[-0.02em] text-[#1F2E10]">
          {isLoggedIn && displayName
            ? `Cześć, ${displayName}!`
            : 'Witaj w LanGuess!'}
        </h1>

        <p className="m-0 text-[16px] leading-[1.5] text-[#3F5A20] max-w-[320px]">
          Przygotowujemy języki i tryby gry. Za chwilę zaczynamy!
        </p>
      </motion.div>
    </motion.div>
  );
}
