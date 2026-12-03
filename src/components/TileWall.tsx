import React from 'react';

const GLYPHS = [
  '語', 'あ', 'Ж', 'ñ', '한', 'ع', 'ß', 'α', 'ह', '汉', 'ö', 'א', 'ç', 'ł', 'ก', 'ü',
  'ا', 'が', 'Ω', 'é', 'ş', 'ø', 'я', 'ā', '愛', 'ő', 'ễ', 'д', 'ф', '다', 'ć', 'μ',
  'ж', 'å', 'ą', 'ï', 'の', 'ب', 'й', 'ž', 'ț', '文', 'ý', 'ə', 'ĝ', 'ś', 'ы', 'ǎ',
  'ए', 'ת', 'ż', 'ī',
];

interface TileWallProps {
  columns: number;
  count: number;
  step?: number;
  offset?: number;
  limeMod?: number;
  limeRem?: number;
  creamMod?: number;
  creamRem?: number;
  compact?: boolean;
  fontSizeClass?: string;
}

/**
 * Renders the decorative grid of multilingual script tiles used in the dark olive panels.
 */
export function TileWall({
  columns,
  count,
  step = 5,
  offset = 0,
  limeMod,
  limeRem = 0,
  creamMod,
  creamRem = 0,
  compact = false,
  fontSizeClass,
}: TileWallProps) {
  const tiles = Array.from({ length: count }, (_, i) => {
    const lime = limeMod ? i % limeMod === limeRem : false;
    const cream = !lime && creamMod ? i % creamMod === creamRem : false;
    return {
      ch: GLYPHS[(i * step + offset) % GLYPHS.length],
      lime,
      cream,
    };
  });

  const rowHeight = compact ? '84px' : '96px';
  const gap = compact ? '12px' : '14px';
  const radius = compact ? 'rounded-[20px]' : 'rounded-[22px]';
  const sizeClass = fontSizeClass ?? (compact ? 'text-[36px]' : 'text-[42px]');

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid content-start pointer-events-none select-none"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: rowHeight,
        gap,
        padding: gap,
      }}
    >
      {tiles.map((t, i) => {
        let colorClasses = 'bg-white/[0.06] text-white/[0.22]';
        if (limeMod || creamMod) {
          colorClasses = 'bg-white/[0.07] text-white/30';
        }
        if (t.lime) {
          colorClasses = 'bg-[#8CC63F] text-[#1F2E10]';
        } else if (t.cream) {
          colorClasses = 'bg-[#F5F9EE] text-[#2C4417]';
        }

        return (
          <div
            key={i}
            className={`${radius} ${colorClasses} ${sizeClass} flex items-center justify-center font-scripts font-bold`}
          >
            {t.ch}
          </div>
        );
      })}
    </div>
  );
}
