'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { TileWall } from '@/components/TileWall';

interface Achievement {
  id: string;
  name: string;
  description: string;
  xpReward: number;
  unlockedAt: string;
}

const LOCAL_AVATARS = [
  '/avatars/04-m3d292ju.jpg',
  '/avatars/0d5c528538304b10b0bbdbce988dd1c9~tplv-jj85edgx6n-image-origin.jpeg',
  '/avatars/117231dd-81e7-4b5a-bce4-4d7bd94733e0.jfif',
  '/avatars/2a183821-03c4-437e-8f55-83561dda8eb2.jfif',
  '/avatars/3df57deb-8306-48cf-bfbc-450750fecb3d.jfif',
  '/avatars/453dd6a1bbbe8e420ef98ae1174fafb1.jpg',
  '/avatars/4880323b-0167-473e-a882-ecc0603f67eb.jfif',
  '/avatars/5f0904c863bf4f23b0b8adc6c85a311c~tplv-jj85edgx6n-image-medium.jpeg',
  '/avatars/6a1e2aa2-168d-4f09-ba43-e8845e8a388f.jfif',
  '/avatars/7ef7d5e0-5340-484e-9fd9-a2160f3e14b7.jfif',
  '/avatars/8e33317f-0c67-4a34-b886-ebe249ca8700.jfif',
  '/avatars/a0a448fa31424c72a8023ba7b91970a0~tplv-jj85edgx6n-image-medium.jpeg',
  '/avatars/b274b7c3-9f9b-459f-9112-f31657c29526.jfif',
  '/avatars/e44b4b35-607f-4ce3-93f3-0bca21c08d43.jfif',
  '/avatars/e93880d9-14d4-464f-b855-fb1357330804.jfif',
  '/avatars/f784c877-64a8-4d8c-b0a3-9310df21fb05.jfif',
  '/avatars/yamal.jpeg',
];

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const router = useRouter();

  const [name, setName] = useState(session?.user?.name || '');
  const [selectedAvatar, setSelectedAvatar] = useState(
    session?.user?.image || LOCAL_AVATARS[0]
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [stats, setStats] = useState<{
    totalXp: number;
    level: number;
    currentXp: number;
    xpForNextLevel: number;
    gamesPlayed: number;
  } | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (session?.user?.id) {
      fetch('/api/user/stats')
        .then((res) => res.json())
        .then((data) => {
          if (data.achievements) {
            setAchievements(data.achievements);
          }
          if (!data.error) {
            setStats({
              totalXp: data.totalXp,
              level: data.level,
              currentXp: data.currentXp,
              xpForNextLevel: data.xpForNextLevel,
              gamesPlayed: data.gamesPlayed,
            });
          }
        })
        .catch((err) => console.error('Failed to load stats:', err));
    }
  }, [session?.user?.id]);

  if (session?.user && !isInitialized) {
    if (session.user.name) setName(session.user.name);
    if (session.user.image) setSelectedAvatar(session.user.image);
    setIsInitialized(true);
  }

  const handleSave = async () => {
    try {
      setIsLoading(true);
      setError('');
      setSaved(false);

      const response = await fetch('/api/user/update', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          image: selectedAvatar,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      await update({
        ...session,
        user: {
          ...session?.user,
          name,
          image: selectedAvatar,
        },
      });

      setSaved(true);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('Nie udało się zapisać zmian.');
    } finally {
      setIsLoading(false);
    }
  };

  const level = stats?.level ?? 1;
  const totalXp = stats?.totalXp ?? 0;
  const currentXp = stats?.currentXp ?? 0;
  const xpForNextLevel = stats?.xpForNextLevel ?? 100;
  const progressPercent =
    xpForNextLevel > 0 ? Math.max(3, (currentXp / xpForNextLevel) * 100) : 3;
  const displayName =
    name || session?.user?.name || session?.user?.email?.split('@')[0] || 'Gracz';

  return (
    <div className="flex flex-wrap min-h-screen bg-[#F5F9EE] font-sans text-[#1F2E10]">
      {/* SIDEBAR */}
      <aside
        className="w-full lg:w-[300px] lg:flex-[0_0_300px] min-w-0 min-h-0 lg:min-h-screen relative overflow-hidden"
        style={{ background: 'linear-gradient(170deg, #3A5A1E 0%, #233812 100%)' }}
      >
        <TileWall columns={3} count={42} step={5} offset={4} compact />

        <div className="relative z-10 h-full flex flex-col justify-between items-center px-4 py-5 lg:px-6 lg:pt-9 lg:pb-7 gap-4 lg:gap-6">
          <Link href="/home" className="flex flex-row lg:flex-col items-center gap-3 lg:gap-4 group">
            <img
              src="/redesign/logo.png"
              alt="LanGuess Logo"
              className="w-[52px] h-[52px] lg:w-[132px] lg:h-[132px] block object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)] group-hover:scale-105 transition-transform"
            />
            <div className="inline-flex items-center px-4 py-1.5 lg:px-6 lg:py-[9px] rounded-full bg-[#F5F9EE] font-display font-extrabold text-[18px] lg:text-[24px] tracking-[-0.02em] text-[#1F2E10]">
              LanGuess
            </div>
          </Link>

          <div className="w-full flex items-center gap-[14px] px-[18px] py-4 rounded-[24px] bg-[#F5F9EE] shadow-[0_18px_40px_rgba(0,0,0,0.3)]">
            <div className="flex-none w-[54px] h-[54px] rounded-full overflow-hidden bg-[#8CC63F] border-2 border-[#6FA32A]">
              <img
                src={selectedAvatar || LOCAL_AVATARS[0]}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-[16px] text-[#1F2E10] truncate">
                {displayName}
              </div>
              <div className="text-[13px] text-[#4B6A28] mt-0.5">
                Poziom {level} • {totalXp} XP
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-[1_1_640px] min-w-0 px-4 py-6 sm:px-12 lg:px-16 lg:py-12 flex flex-col gap-6 sm:gap-9">
        <div className="flex flex-wrap gap-3 sm:gap-4 items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-[18px]">
            <Link
              href="/home"
              aria-label="Wróć do wyboru trybu"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-[14px] sm:rounded-[16px] bg-white border-2 border-[#DDE8CC] flex items-center justify-center hover:border-[#8CC63F] transition-colors shrink-0"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1F2E10"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </Link>
            <h1 className="m-0 font-display font-extrabold text-[26px] sm:text-[42px] tracking-[-0.025em] text-[#1F2E10]">
              Edytuj profil
            </h1>
          </div>

          <button
            type="button"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="inline-flex items-center gap-2 h-10 px-4 text-[13px] sm:h-12 sm:px-6 sm:text-[15px] rounded-full border-2 border-[#C2381B] text-[#A82E14] font-bold bg-white hover:bg-[#FDE8E1] transition-colors cursor-pointer"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#A82E14"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
            Wyloguj się
          </button>
        </div>

        {/* PROFILE CARD */}
        <div className="flex flex-wrap rounded-[24px] sm:rounded-[32px] bg-white border border-[#E4EDD5] shadow-[0_24px_60px_rgba(31,46,16,0.1)] overflow-hidden">
          <div className="flex-[1_1_400px] min-w-0 p-5 sm:p-10 flex flex-col items-center gap-5 sm:gap-[22px]">
            <div className="p-1.5 rounded-full bg-[#8CC63F]">
              <div className="w-[128px] h-[128px] sm:w-[168px] sm:h-[168px] rounded-full border-[5px] border-white overflow-hidden bg-[#EEF7DD]">
                <img
                  src={selectedAvatar || LOCAL_AVATARS[0]}
                  alt="Aktualny awatar"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="w-full">
              <div className="flex justify-between items-baseline text-[15px] font-bold">
                <span className="text-[#2C4417]">Poziom {level}</span>
                <span className="text-[#4B6A28] text-[14px]">{totalXp} XP</span>
              </div>
              <div className="mt-2.5 h-[14px] rounded-full bg-[#E8F0DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#8CC63F] transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="mt-2.5 text-center text-[14px] text-[#4B6A28]">
                {currentXp} / {xpForNextLevel} XP do poziomu {level + 1}
              </div>
            </div>

            <div className="w-full flex flex-col gap-2">
              <label
                htmlFor="nick"
                className="text-[14px] font-bold pl-1 text-[#2C4417]"
              >
                Twój nickname
              </label>
              <input
                id="nick"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSaved(false);
                }}
                maxLength={20}
                placeholder="Wpisz swój nick..."
                className="w-full h-[58px] px-[22px] rounded-[18px] border-2 border-[#DDE8CC] bg-[#FAFCF6] font-sans text-[18px] font-bold text-[#1F2E10] text-center focus:outline-none focus:ring-[3px] focus:ring-[#8CC63F] focus:border-[#4B6A28]"
              />
            </div>

            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading}
              className="w-full h-[58px] border-0 rounded-full bg-[#1F2E10] text-[#F5F9EE] text-[17px] font-bold cursor-pointer shadow-[0_12px_28px_rgba(31,46,16,0.25)] hover:bg-[#2C4417] disabled:opacity-60 transition-colors flex items-center justify-center gap-2.5"
            >
              {isLoading ? (
                'Zapisywanie...'
              ) : saved ? (
                <>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#8CC63F"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  Zapisano
                </>
              ) : (
                'Zapisz zmiany'
              )}
            </button>

            {error && (
              <div className="text-[#B83A1B] text-sm font-semibold text-center">
                {error}
              </div>
            )}
          </div>

          <div className="flex-[1_1_440px] min-w-0 p-5 sm:p-10 bg-[#F8FBF2] border-t lg:border-t-0 lg:border-l border-[#E4EDD5] flex flex-col gap-5 sm:gap-[22px]">
            <div className="font-display font-extrabold text-[20px] sm:text-[22px] tracking-[-0.01em]">
              Wybierz nowy awatar
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 sm:gap-4">
              {LOCAL_AVATARS.map((url, index) => {
                const isSelected = selectedAvatar === url;
                return (
                  <button
                    key={url}
                    type="button"
                    aria-label={`Awatar ${index + 1}`}
                    onClick={() => {
                      setSelectedAvatar(url);
                      setSaved(false);
                    }}
                    className="relative w-full aspect-square border-0 rounded-full cursor-pointer transition-transform hover:scale-105 p-0 bg-transparent"
                    style={{
                      boxShadow: isSelected
                        ? '0 0 0 4px #F8FBF2, 0 0 0 7px #8CC63F'
                        : '0 6px 14px rgba(31,46,16,0.14)',
                    }}
                  >
                    <img
                      src={url}
                      alt={`Awatar ${index + 1}`}
                      className="w-full h-full object-cover rounded-full"
                    />
                    {isSelected && (
                      <span className="absolute -right-1 -bottom-1 w-[26px] h-[26px] rounded-full bg-[#1F2E10] border-[3px] border-[#F8FBF2] flex items-center justify-center">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#8CC63F"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="text-[14px] text-[#4B6A28] mt-auto">
              Kliknij, aby wybrać awatar z kolekcji.
            </div>
          </div>
        </div>

        {/* ACHIEVEMENTS */}
        <div className="flex flex-col gap-4">
          <h2 className="m-0 font-display font-extrabold text-[28px] tracking-[-0.02em]">
            Twoje osiągnięcia
          </h2>

          {achievements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <div
                  key={achievement.id}
                  className="bg-white border border-[#E4EDD5] rounded-[24px] p-5 shadow-[0_12px_30px_rgba(31,46,16,0.06)] flex items-start gap-4"
                >
                  <div className="w-12 h-12 rounded-[16px] bg-[#8CC63F] flex items-center justify-center shrink-0">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="#1F2E10"
                      aria-hidden="true"
                    >
                      <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="m-0 font-bold text-[17px] text-[#1F2E10]">
                      {achievement.name}
                    </h3>
                    <p className="mt-1 mb-2 text-[14px] text-[#4B6A28]">
                      {achievement.description}
                    </p>
                    <span className="inline-block bg-[#E4F2CC] text-[#2C4417] text-xs font-bold px-3 py-1 rounded-full">
                      +{achievement.xpReward} XP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2.5 px-6 py-9 rounded-[28px] border-2 border-dashed border-[#C9DBAA] bg-[#EEF4E2] text-center">
              <div className="w-16 h-16 rounded-[20px] bg-[#8CC63F] flex items-center justify-center">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#1F2E10"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 21v-9" />
                  <path d="M12 12c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5z" />
                  <path d="M12 14c0-3-2.2-5-5.5-5 0 3 2.2 5 5.5 5z" />
                </svg>
              </div>
              <div className="font-extrabold text-[18px] text-[#2C4417]">
                Brak osiągnięć
              </div>
              <div className="text-[15px] text-[#3F5A20]">
                Graj w grę, aby zdobywać odznaki i punkty XP!
              </div>
              <Link
                href="/home"
                className="mt-2 inline-flex items-center gap-2.5 h-[46px] px-6 rounded-full bg-[#8CC63F] text-[#1F2E10] font-bold text-[15px] hover:bg-[#7DB832] transition-colors"
              >
                Zagraj teraz
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
