'use client';

function toIsoDate(brDate: string): string {
  if (!brDate) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(brDate)) return brDate;
  const match = brDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return '';
  const [, day, month, year] = match;
  return `${year}-${month}-${day}`;
}

function toBrDate(isoDate: string): string {
  if (!isoDate) return '';
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

interface FilterDateRangeProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
}

export function FilterDateRange({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}: FilterDateRangeProps) {
  const isoStart = toIsoDate(startDate);
  const isoEnd = toIsoDate(endDate);

  return (
    <div className='sticky top-0 z-20 border-b border-[#dfe6ee] bg-white/95 backdrop-blur-md'>
      <div className='px-4 sm:px-8 py-5'>
        <div className='max-w-[1400px] mx-auto flex flex-col gap-3'>
          <div className='flex flex-wrap items-end gap-3'>
            <label className='flex flex-col gap-1.5 text-[10px] uppercase tracking-widest font-bold text-[#6c7685] min-w-0'>
              Início
              <input
                type='date'
                lang='pt-BR'
                value={isoStart}
                max={isoEnd || undefined}
                onChange={(e) => onStartDateChange(toBrDate(e.target.value))}
                className='h-10 rounded-2xl border border-[#dfe6ee] bg-[#f4f7fb] px-3.5 text-sm font-semibold text-[#0b1f3a] outline-none focus:border-[#00b8cf]'
              />
            </label>

            <label className='flex flex-col gap-1.5 text-[10px] uppercase tracking-widest font-bold text-[#6c7685] min-w-0'>
              Fim
              <input
                type='date'
                lang='pt-BR'
                value={isoEnd}
                min={isoStart || undefined}
                onChange={(e) => onEndDateChange(toBrDate(e.target.value))}
                className='h-10 rounded-2xl border border-[#dfe6ee] bg-[#f4f7fb] px-3.5 text-sm font-semibold text-[#0b1f3a] outline-none focus:border-[#00b8cf]'
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
