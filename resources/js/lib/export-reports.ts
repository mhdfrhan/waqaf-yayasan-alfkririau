import type { AuditLogEntry, DisbursementRecord } from '@/lib/admin-storage';
import { formatRupiah } from '@/lib/currency';
import type {
    ProgramDetail,
    PublicDonationReceipt,
    TransparencyLedgerSummary,
} from '@/types/waqaf';

export type ExportFormat = 'xls' | 'csv';

function triggerDownload(
    content: string,
    filename: string,
    mimeType: string,
): void {
    if (typeof window === 'undefined') {
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number | null | undefined): string {
    const str = value === null || value === undefined ? '' : String(value);
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function escapeHtml(value: string | number | null | undefined): string {
    const str = value === null || value === undefined ? '' : String(value);
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function exportTableReport(options: {
    title: string;
    subtitle: string;
    filenameBase: string;
    headers: string[];
    rows: Array<Array<string | number>>;
    format: ExportFormat;
}): void {
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (options.format === 'csv') {
        const csvLines = [
            `# ${options.title}`,
            `# ${options.subtitle}`,
            options.headers.map(escapeCsvCell).join(','),
            ...options.rows.map((row) => row.map(escapeCsvCell).join(',')),
        ];
        const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
        triggerDownload(
            csvContent,
            `${options.filenameBase}-${dateStamp}.csv`,
            'text/csv;charset=utf-8;',
        );
        return;
    }

    const headerCells = options.headers
        .map(
            (h) =>
                `<th style="background-color:#0B2216;color:#FFFFFF;font-weight:bold;padding:8px 12px;border:1px solid #CBD4DF;text-align:left;">${escapeHtml(h)}</th>`,
        )
        .join('');

    const bodyRows = options.rows
        .map((row, idx) => {
            const bg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
            const cells = row
                .map((cell) => {
                    const isNum = typeof cell === 'number';
                    return `<td style="background-color:${bg};padding:7px 12px;border:1px solid #E2E8F0;${isNum ? 'text-align:right;mso-number-format:\\#\\,\\#\\#0;' : ''}">${escapeHtml(cell)}</td>`;
                })
                .join('');
            return `<tr>${cells}</tr>`;
        })
        .join('');

    const xlsHtml = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="UTF-8" />
<style>
table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11pt; }
</style>
</head>
<body>
<h2 style="font-family:Arial,sans-serif;color:#10325E;margin-bottom:4px;">${escapeHtml(options.title)}</h2>
<p style="font-family:Arial,sans-serif;color:#475569;margin-top:0;margin-bottom:16px;">${escapeHtml(options.subtitle)}</p>
<table>
<thead><tr>${headerCells}</tr></thead>
<tbody>${bodyRows}</tbody>
</table>
</body>
</html>`;

    triggerDownload(
        xlsHtml,
        `${options.filenameBase}-${dateStamp}.xls`,
        'application/vnd.ms-excel;charset=utf-8;',
    );
}

export function exportDonationsReport(
    receipts: PublicDonationReceipt[],
    format: ExportFormat,
): void {
    exportTableReport({
        title: 'Laporan Transaksi Wakaf & Infaq - Badan Wakaf Al-Fikri Riau',
        subtitle: `Total ${receipts.length} transaksi tercatat · Yayasan Wakaf Islam Al-Fikri Riau`,
        filenameBase: 'laporan-donasi-alfikri',
        format,
        headers: [
            'No. Invoice',
            'Kode Publik',
            'Tanggal',
            'Nama Wakif / Donatur',
            'Wakaf Atas Nama',
            'Program',
            'Jenis Akad',
            'Metode Pembayaran',
            'Nominal Pokok (Rp)',
            'Status',
            'No. Sertifikat Wakaf',
        ],
        rows: receipts.map((r) => [
            r.invoiceNo,
            r.publicCode,
            r.createdAtIso.slice(0, 10),
            r.donorDisplayName,
            r.onBehalfOf ?? '-',
            r.programTitle,
            r.akadType.toUpperCase(),
            r.paymentChannelCode.toUpperCase(),
            r.baseAmount,
            r.status.toUpperCase(),
            r.certificateCode ?? '-',
        ]),
    });
}

export function exportDisbursementsReport(
    disbursements: DisbursementRecord[],
    format: ExportFormat,
): void {
    exportTableReport({
        title: 'Laporan Penyaluran Dana & Bukti BAST/LPJ - Badan Wakaf Al-Fikri Riau',
        subtitle: `Total ${disbursements.length} pencairan terverifikasi · Yayasan Wakaf Islam Al-Fikri Riau`,
        filenameBase: 'laporan-penyaluran-alfikri',
        format,
        headers: [
            'ID Penyaluran',
            'Tanggal Penyaluran',
            'Kode Dokumen BAST/LPJ',
            'Jenis Akad',
            'Program Sasaran',
            'Unit Penerima Manfaat',
            'Nominal Penyaluran (Rp)',
            'Jumlah Foto Bukti',
            'Keterangan Penggunaan',
        ],
        rows: disbursements.map((d) => [
            d.id,
            d.dateLabel,
            d.documentCode,
            d.akadType.toUpperCase(),
            d.programTitle,
            d.beneficiaryUnit,
            d.amount,
            d.proofImages?.length ?? 0,
            d.usageNote,
        ]),
    });
}

export function exportProgramsReport(
    programs: ProgramDetail[],
    format: ExportFormat,
): void {
    exportTableReport({
        title: 'Rekapitulasi Program Wakaf & Infaq - Badan Wakaf Al-Fikri Riau',
        subtitle: `Total ${programs.length} program terdaftar · Yayasan Wakaf Islam Al-Fikri Riau`,
        filenameBase: 'rekap-program-alfikri',
        format,
        headers: [
            'Kode Program',
            'Judul Program',
            'Kategori',
            'Akad',
            'Unit Penerima',
            'Dana Terkumpul (Rp)',
            'Target Dana (Rp)',
            'Jumlah Wakif',
            'Sisa Hari',
            'Status',
        ],
        rows: programs.map((p) => [
            p.id,
            p.title,
            p.categoryName,
            p.akadType.toUpperCase(),
            p.beneficiaryUnit,
            p.collectedAmount,
            p.targetAmount ?? 0,
            p.donorCount,
            p.daysRemaining ?? 'Terbuka',
            p.status.toUpperCase(),
        ]),
    });
}

export function exportExecutiveLedgerReport(
    ledger: TransparencyLedgerSummary,
    disbursements: DisbursementRecord[],
    receipts: PublicDonationReceipt[],
    format: ExportFormat,
): void {
    const totalDisbursed = disbursements.reduce((s, d) => s + d.amount, 0);
    exportTableReport({
        title: 'Laporan Eksekutif Buku Besar Pos Dana - Badan Wakaf Al-Fikri Riau',
        subtitle: `Ringkasan Kas Wakaf & Infaq (${formatRupiah(ledger.totalCollected)} terhimpun · ${formatRupiah(totalDisbursed)} disalurkan)`,
        filenameBase: 'buku-besar-eksekutif-alfikri',
        format,
        headers: [
            'Pos Dana Akad',
            'Total Dana Terhimpun (Rp)',
            'Total Telah Disalurkan (Rp)',
            'Saldo Kas Tersedia (Rp)',
            'Keterangan Pengelolaan',
        ],
        rows: [
            ...ledger.fundsComparison.map((f) => [
                f.label,
                f.collectedAmount,
                f.disbursedAmount,
                Math.max(0, f.collectedAmount - f.disbursedAmount),
                f.principleNote,
            ]),
            [
                'TOTAL KESELURUHAN BUKU BESAR',
                ledger.totalCollected,
                totalDisbursed,
                Math.max(0, ledger.totalCollected - totalDisbursed),
                `${receipts.length} transaksi terbaru & ${disbursements.length} dokumen BAST/LPJ`,
            ],
        ],
    });
}

export function exportAuditLogsReport(
    logs: AuditLogEntry[],
    format: ExportFormat,
): void {
    exportTableReport({
        title: 'Laporan Jejak Audit (Audit Log) - Badan Wakaf Al-Fikri Riau',
        subtitle: `Total ${logs.length} aktivitas terekam secara permanen`,
        filenameBase: 'audit-log-alfikri',
        format,
        headers: [
            'ID Log',
            'Waktu Kejadian',
            'Nama Pelaku',
            'Peran / Role',
            'Modul Terkait',
            'Rincian Aktivitas Perubahan',
        ],
        rows: logs.map((l) => [
            l.id,
            l.timestamp,
            l.actor,
            l.role,
            l.module,
            l.action,
        ]),
    });
}
