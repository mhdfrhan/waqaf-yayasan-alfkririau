import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ProgramCard } from '@/components/waqaf/program-card';
import type { ProgramSummary } from '@/types/waqaf';

interface AnimatedProgramGridProps {
    programs: ProgramSummary[];
}

export function AnimatedProgramGrid({ programs }: AnimatedProgramGridProps) {
    const shouldReduceMotion = useReducedMotion();
    const animate = !shouldReduceMotion;

    return (
        <div className="columns-2 gap-3 sm:gap-4 lg:columns-3 lg:gap-6">
            <AnimatePresence mode="popLayout" initial={false}>
                {programs.map((program) => (
                    <motion.div
                        key={program.id}
                        layout={animate}
                        initial={
                            animate ? { opacity: 0, scale: 0.96, y: 12 } : false
                        }
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={animate ? { opacity: 0, scale: 0.96 } : undefined}
                        transition={{
                            duration: 0.3,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="mb-3 break-inside-avoid sm:mb-4 lg:mb-6"
                    >
                        <ProgramCard program={program} />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
