import type { CoverTone } from '../types/library.ts';

interface BookCoverThumbProps {
  title: string;
  author: string;
  callNumber: string;
  tone: CoverTone;
  size?: 'sm' | 'md' | 'lg';
}

const TONE_STYLES: Record<
  CoverTone,
  { bg: string; spine: string; text: string; muted: string; rule: string }
> = {
  teal: {
    bg: 'bg-[#5E1724]',
    spine: 'bg-[#3F0D16]',
    text: 'text-[#FAF5F0]',
    muted: 'text-[#E9C4A6]',
    rule: 'border-[#7E2535]',
  },
  slate: {
    bg: 'bg-[#2C2125]',
    spine: 'bg-[#191114]',
    text: 'text-[#FAF5F0]',
    muted: 'text-[#D8C5C0]',
    rule: 'border-[#4A383E]',
  },
  amber: {
    bg: 'bg-[#8B4A1F]',
    spine: 'bg-[#592D10]',
    text: 'text-[#FFFDF8]',
    muted: 'text-[#F6D5A9]',
    rule: 'border-[#A65C2B]',
  },
  stone: {
    bg: 'bg-[#574943]',
    spine: 'bg-[#382E2A]',
    text: 'text-[#FAF5F0]',
    muted: 'text-[#DDD0C8]',
    rule: 'border-[#736159]',
  },
  indigo: {
    bg: 'bg-[#282B4A]',
    spine: 'bg-[#181A30]',
    text: 'text-[#F5F4FA]',
    muted: 'text-[#C8CAE8]',
    rule: 'border-[#3F436E]',
  },
  emerald: {
    bg: 'bg-[#1E4739]',
    spine: 'bg-[#122D24]',
    text: 'text-[#F4FAF7]',
    muted: 'text-[#B4DFCF]',
    rule: 'border-[#2D6451]',
  },
};

export function BookCoverThumb({
  title,
  author,
  callNumber,
  tone,
  size = 'md',
}: BookCoverThumbProps) {
  const palette = TONE_STYLES[tone] ?? TONE_STYLES.teal;

  if (size === 'sm') {
    return (
      <div
        aria-hidden="true"
        className={`relative w-9 h-12 shrink-0 rounded-[4px] overflow-hidden flex ${palette.bg}`}
      >
        <div className={`w-1.5 h-full shrink-0 ${palette.spine}`} />
        <div className="flex-1 p-1.5 flex flex-col justify-between">
          <div className={`h-0.5 w-4 border-t ${palette.rule}`} />
          <span
            className={`font-serif text-[8px] leading-[1.05] font-semibold line-clamp-2 ${palette.text}`}
          >
            {title}
          </span>
        </div>
      </div>
    );
  }

  const dims =
    size === 'lg'
      ? 'w-36 h-48 rounded-lg'
      : 'w-20 h-28 rounded-[5px]';

  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 overflow-hidden flex border border-black/10 ${dims} ${palette.bg}`}
    >
      <div
        className={`${size === 'lg' ? 'w-3' : 'w-2'} h-full shrink-0 ${palette.spine}`}
      />
      <div
        className={`flex-1 flex flex-col justify-between ${
          size === 'lg' ? 'p-3.5' : 'p-2'
        }`}
      >
        <div className={`border-b pb-1.5 ${palette.rule}`}>
          <p
            className={`font-mono uppercase tracking-wider ${
              size === 'lg' ? 'text-[9px]' : 'text-[7px]'
            } truncate ${palette.muted}`}
          >
            {callNumber}
          </p>
        </div>

        <div className="my-auto">
          <p
            className={`font-serif font-semibold leading-tight ${
              size === 'lg' ? 'text-base line-clamp-4' : 'text-[11px] line-clamp-3'
            } ${palette.text}`}
          >
            {title}
          </p>
        </div>

        <p
          className={`truncate ${
            size === 'lg' ? 'text-[11px]' : 'text-[8px]'
          } ${palette.muted}`}
        >
          {author}
        </p>
      </div>
    </div>
  );
}
