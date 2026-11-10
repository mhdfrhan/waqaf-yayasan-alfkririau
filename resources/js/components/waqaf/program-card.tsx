import { Link } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import {
    calculateProgressPercent,
    formatCompactRupiah,
    formatNumberId,
    formatRupiah,
} from '@/lib/currency';
import type { ProgramSummary } from '@/types/waqaf';

interface ProgramCardProps {
    program: ProgramSummary;
}

export function ProgramCard({ program }: ProgramCardProps) {
    const shouldReduceMotion = useReducedMotion();
    const progressPercent = calculateProgressPercent(
        program.collectedAmount,
        program.targetAmount,
    );

    const showExtraDetail = program.isUrgent || program.packages.length >= 3;

    return (
        <motion.div
            whileHover={shouldReduceMotion ? undefined : { y: -3 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
        >
            <Link
                href={`/program/${program.slug}`}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white p-2.5 transition-all duration-200 hover:border-[#4F9A2A]/50 hover:bg-[#F2F9EC]/85 hover:shadow-[0_10px_28px_rgba(40,97,25,0.07)] focus-visible:ring-2 focus-visible:ring-[#286119] focus-visible:ring-offset-2 focus-visible:outline-hidden sm:rounded-2xl sm:p-4"
            >
                <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-100 bg-slate-50 transition-colors group-hover:border-[#4F9A2A]/25 sm:rounded-xl">
                    <img
                        src={program.imageUrl}
                        alt={program.imageAlt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                </div>

                <div className="mt-2.5 flex flex-col sm:mt-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
                        <span className="truncate rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-semibold text-[#10325E] transition-colors group-hover:border-[#4F9A2A]/30 group-hover:bg-white sm:px-2">
                            {program.categoryName}
                        </span>
                        <span className="font-bold text-[#286119] uppercase">
                            {program.akadType}
                        </span>
                    </div>

                    <h3 className="font-display mt-2 text-xs leading-snug font-bold text-[#10325E] transition-colors duration-150 group-hover:text-[#286119] sm:mt-2.5 sm:text-base">
                        {program.title}
                    </h3>

                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                        {program.beneficiaryUnit}
                    </p>

                    {showExtraDetail && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {program.summary}
                        </p>
                    )}

                    {program.packages[0] && (
                        <div className="mt-2">
                            <span className="inline-block rounded-md border border-[#4F9A2A]/20 bg-[#F2F9EC] px-2 py-0.5 text-xs font-semibold text-[#286119] transition-colors group-hover:bg-white">
                                Mulai{' '}
                                {formatCompactRupiah(
                                    program.packages[0].amount,
                                )}
                            </span>
                        </div>
                    )}

                    <div className="mt-3 pt-1 sm:mt-4">
                        <div
                            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 transition-colors group-hover:bg-white"
                            role="progressbar"
                            aria-valuenow={progressPercent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Progres penghimpunan ${program.title}`}
                        >
                            <div
                                className="h-full rounded-full bg-[#3D7C20] transition-colors group-hover:bg-[#286119]"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>

                        <div className="mt-2.5 flex flex-col justify-between gap-1 border-t border-slate-100 pt-2.5 transition-colors group-hover:border-[#4F9A2A]/20 sm:flex-row sm:items-baseline sm:gap-2">
                            <div>
                                <p className="text-xs text-slate-500">
                                    Terkumpul
                                </p>
                                <p className="font-display text-xs font-bold text-[#10325E] tabular-nums sm:text-sm">
                                    <span className="sm:hidden">
                                        {formatCompactRupiah(
                                            program.collectedAmount,
                                        )}
                                    </span>
                                    <span className="hidden sm:inline">
                                        {formatRupiah(program.collectedAmount)}
                                    </span>
                                </p>
                            </div>

                            <div className="sm:text-right">
                                <p className="text-xs text-slate-500">
                                    {program.daysRemaining !== null
                                        ? 'Sisa waktu'
                                        : 'Partisipasi'}
                                </p>
                                <p className="text-xs font-semibold text-[#286119] tabular-nums">
                                    {program.daysRemaining !== null
                                        ? `${formatNumberId(program.daysRemaining)} hari`
                                        : `${formatNumberId(program.donorCount)} wakif`}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    );
}
