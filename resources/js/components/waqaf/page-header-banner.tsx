import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderBannerProps {
    title: string;
    description?: ReactNode;
    children?: ReactNode;
    maxWidthClassName?: string;
}

export function PageHeaderBanner({
    title,
    description,
    children,
    maxWidthClassName = 'max-w-7xl',
}: PageHeaderBannerProps) {
    return (
        <section className="border-b border-white/10 bg-[#0B2216] py-10 text-white sm:py-14">
            <div
                className={cn(
                    'mx-auto px-4 sm:px-6 lg:px-8',
                    maxWidthClassName,
                )}
            >
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
                        {description}
                    </p>
                )}
                {children && <div className="mt-6">{children}</div>}
            </div>
        </section>
    );
}
