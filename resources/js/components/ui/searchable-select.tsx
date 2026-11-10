import {
    CheckIcon,
    ChevronDownIcon,
    SearchIcon,
    XIcon,
} from 'lucide-react';
import {
    type KeyboardEvent,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { cn } from '@/lib/utils';

export interface SearchableSelectOption {
    value: string;
    label: string;
    description?: string;
    badge?: string;
    group?: string;
}

interface SearchableSelectProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    options: SearchableSelectOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    className?: string;
    disabled?: boolean;
    filterGroups?: Array<{ id: string; label: string }>;
    'aria-label'?: string;
}

export function SearchableSelect({
    id,
    value,
    onChange,
    options,
    placeholder = 'Pilih opsi...',
    searchPlaceholder = 'Cari...',
    className,
    disabled = false,
    filterGroups,
    'aria-label': ariaLabel,
}: SearchableSelectProps) {
    const generatedId = useId();
    const componentId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [selectedGroup, setSelectedGroup] = useState<string>('semua');
    const [highlightedIndex, setHighlightedIndex] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const listboxRef = useRef<HTMLUListElement>(null);

    const selectedOption = useMemo(
        () => options.find((opt) => opt.value === value),
        [options, value],
    );

    const filteredOptions = useMemo(() => {
        const query = search.trim().toLowerCase();
        return options.filter((opt) => {
            if (
                selectedGroup !== 'semua' &&
                opt.group &&
                opt.group !== selectedGroup
            ) {
                return false;
            }
            if (!query) {
                return true;
            }
            return (
                opt.label.toLowerCase().includes(query) ||
                (opt.description && opt.description.toLowerCase().includes(query)) ||
                (opt.badge && opt.badge.toLowerCase().includes(query))
            );
        });
    }, [options, search, selectedGroup]);

    useEffect(() => {
        if (open) {
            setSearch('');
            setHighlightedIndex(0);
            setTimeout(() => {
                searchInputRef.current?.focus();
            }, 50);
        }
    }, [open]);

    // Close on outside click
    useEffect(() => {
        if (!open) {
            return;
        }
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [open]);

    const handleKeyDown = (e: KeyboardEvent) => {
        if (disabled) {
            return;
        }

        if (!open) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                e.preventDefault();
                setOpen(true);
            }
            return;
        }

        if (e.key === 'Escape') {
            e.preventDefault();
            setOpen(false);
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                prev < filteredOptions.length - 1 ? prev + 1 : 0,
            );
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightedIndex((prev) =>
                prev > 0 ? prev - 1 : filteredOptions.length - 1,
            );
            return;
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            const chosen = filteredOptions[highlightedIndex];
            if (chosen) {
                onChange(chosen.value);
                setOpen(false);
            }
        }
    };

    return (
        <div
            ref={containerRef}
            className={cn('relative w-full', className)}
            onKeyDown={handleKeyDown}
        >
            <button
                type="button"
                id={componentId}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={ariaLabel ?? placeholder}
                onClick={() => setOpen((prev) => !prev)}
                className={cn(
                    'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-left text-sm font-semibold text-[#10325E] transition-all hover:border-[#4F9A2A]/50 focus:border-[#286119] focus:ring-2 focus:ring-[#286119]/20 focus:outline-hidden disabled:cursor-not-allowed disabled:opacity-60',
                    open && 'border-[#286119] ring-2 ring-[#286119]/20',
                )}
            >
                <div className="flex min-w-0 items-center gap-2 truncate">
                    {selectedOption ? (
                        <>
                            <span className="truncate">
                                {selectedOption.label}
                            </span>
                            {selectedOption.badge && (
                                <span className="shrink-0 rounded bg-[#F2F9EC] px-1.5 py-0.5 text-xs font-bold text-[#286119]">
                                    {selectedOption.badge}
                                </span>
                            )}
                        </>
                    ) : (
                        <span className="text-slate-400 font-normal">
                            {placeholder}
                        </span>
                    )}
                </div>
                <ChevronDownIcon
                    className={cn(
                        'size-4 shrink-0 text-slate-400 transition-transform duration-200',
                        open && 'rotate-180 text-[#286119]',
                    )}
                />
            </button>

            {open && (
                <div className="waqaf-public absolute top-full left-0 z-50 mt-1.5 w-full min-w-[240px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl transition-all animate-in fade-in zoom-in-95">
                    {/* Search and Category Filter Header */}
                    <div className="border-b border-slate-100 p-2.5 space-y-2">
                        <div className="relative">
                            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                ref={searchInputRef}
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setHighlightedIndex(0);
                                }}
                                placeholder={searchPlaceholder}
                                aria-label="Ketik untuk mencari"
                                className="h-9 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] pr-8 pl-8.5 text-sm text-[#10325E] placeholder:text-slate-400 focus:border-[#286119] focus:bg-white focus:outline-hidden"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch('')}
                                    className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    <XIcon className="size-3.5" />
                                </button>
                            )}
                        </div>

                        {filterGroups && filterGroups.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                                <button
                                    type="button"
                                    onClick={() => setSelectedGroup('semua')}
                                    className={cn(
                                        'rounded-md px-2 py-0.5 text-xs font-semibold transition-colors',
                                        selectedGroup === 'semua'
                                            ? 'bg-[#286119] text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-[#F2F9EC]',
                                    )}
                                >
                                    Semua
                                </button>
                                {filterGroups.map((grp) => (
                                    <button
                                        key={grp.id}
                                        type="button"
                                        onClick={() => setSelectedGroup(grp.id)}
                                        className={cn(
                                            'rounded-md px-2 py-0.5 text-xs font-semibold transition-colors',
                                            selectedGroup === grp.id
                                                ? 'bg-[#286119] text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-[#F2F9EC]',
                                        )}
                                    >
                                        {grp.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Options Listbox */}
                    <ul
                        ref={listboxRef}
                        role="listbox"
                        className="max-h-56 overflow-y-auto p-1.5 space-y-0.5"
                    >
                        {filteredOptions.length === 0 ? (
                            <li className="px-3 py-4 text-center text-xs text-slate-400">
                                Tidak ada opsi yang cocok dengan pencarian.
                            </li>
                        ) : (
                            filteredOptions.map((opt, idx) => {
                                const isSelected = opt.value === value;
                                const isHighlighted = idx === highlightedIndex;

                                return (
                                    <li
                                        key={opt.value}
                                        role="option"
                                        aria-selected={isSelected}
                                        onMouseEnter={() =>
                                            setHighlightedIndex(idx)
                                        }
                                        onClick={() => {
                                            onChange(opt.value);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            'flex cursor-pointer items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors',
                                            isSelected &&
                                                'bg-[#F2F9EC] font-bold text-[#286119]',
                                            isHighlighted &&
                                                !isSelected &&
                                                'bg-slate-50 text-[#10325E]',
                                            !isSelected &&
                                                !isHighlighted &&
                                                'text-slate-700',
                                        )}
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <span className="truncate">
                                                    {opt.label}
                                                </span>
                                                {opt.badge && (
                                                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600">
                                                        {opt.badge}
                                                    </span>
                                                )}
                                            </div>
                                            {opt.description && (
                                                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 font-normal">
                                                    {opt.description}
                                                </p>
                                            )}
                                        </div>
                                        {isSelected && (
                                            <CheckIcon className="size-4 shrink-0 text-[#286119] mt-0.5" />
                                        )}
                                    </li>
                                );
                            })
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
}
