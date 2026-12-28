import QRCode from 'qrcode';
import { formatRupiah } from '@/lib/currency';
import type { PublicDonationReceipt } from '@/types/waqaf';

function triggerBlobDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function loadLogoImage(): Promise<HTMLImageElement> {
    const { promise, resolve } = Promise.withResolvers<HTMLImageElement>();
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = '/assets/logo.webp';
    return promise;
}

/**
 * Generates an official high-resolution (2400 x 1700, 300 DPI A4 Landscape)
 * Sertifikat Apresiasi Wakaf directly as a downloadable PNG file.
 */
export async function downloadCertificatePng(
    receipt: PublicDonationReceipt,
): Promise<void> {
    const width = 2400;
    const height = 1700;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Canvas 2D context not available');
    }

    // 1. Background fill (Clean crisp paper tone)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle ivory/cream inner tint
    ctx.fillStyle = '#FDFFFC';
    ctx.fillRect(40, 40, width - 80, height - 80);

    // 2. Prestigious Islamic Double Border
    // Outer Border (Forest Green #081F14)
    ctx.strokeStyle = '#081F14';
    ctx.lineWidth = 14;
    ctx.strokeRect(50, 50, width - 100, height - 100);

    // Thin accent line
    ctx.strokeStyle = '#D9A334'; // Gold
    ctx.lineWidth = 3;
    ctx.strokeRect(66, 66, width - 132, height - 132);

    // Inner Border (Green #286119)
    ctx.strokeStyle = '#286119';
    ctx.lineWidth = 6;
    ctx.strokeRect(76, 76, width - 152, height - 152);

    // Corner Ornaments (Classic geometric knots)
    const drawCornerKnot = (x: number, y: number) => {
        ctx.save();
        ctx.strokeStyle = '#D9A334';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#286119';
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    drawCornerKnot(76, 76);
    drawCornerKnot(width - 76, 76);
    drawCornerKnot(76, height - 76);
    drawCornerKnot(width - 76, height - 76);

    // 3. Draw Logo (Large and Prominent, 150px wide)
    const logoImg = await loadLogoImage();
    const logoSize = 140;
    const logoX = width / 2 - logoSize / 2;
    const logoY = 120;

    // Logo background crest circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, logoY + logoSize / 2, logoSize / 2 + 10, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#286119';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(width / 2, logoY + logoSize / 2, logoSize / 2 + 14, 0, Math.PI * 2);
    ctx.strokeStyle = '#D9A334';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    if (logoImg.complete && logoImg.naturalWidth > 0) {
        ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
    }

    // 4. Header Titles
    ctx.textAlign = 'center';

    // Foundation Name
    ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#286119';
    ctx.fillText('BADAN WAKAF AL-FIKRI', width / 2, 320);

    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        'YAYASAN WAKAF ISLAM AL-FIKRI RIAU (NAZHIR WAKAF UMAT)',
        width / 2,
        360,
    );

    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
        'SK Kemenkumham RI: AHU-6809.AH.01.04.TAHUN 2011 · Akta Notaris No. 19 Tahun 2010',
        width / 2,
        392,
    );

    // Decorative divider
    ctx.strokeStyle = '#D9A334';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 280, 420);
    ctx.lineTo(width / 2 + 280, 420);
    ctx.stroke();

    // 5. Certificate Title
    const isWakaf = receipt.akadType === 'wakaf';
    const certTitle = isWakaf
        ? 'SERTIFIKAT APRESIASI WAKAF'
        : 'SERTIFIKAT APRESIASI INFAQ';
    ctx.font = '800 64px "Rethink Sans", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(certTitle, width / 2, 510);

    const defaultCodePrefix = isWakaf ? 'SAW/BW-AF/2026/' : 'SAI/UPZ-AF/2026/';
    const certCode =
        receipt.certificateCode ??
        `${defaultCodePrefix}${receipt.invoiceNo.replace(/[^a-zA-Z0-9]/g, '')}`;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#286119';
    ctx.fillText(`Nomor Sertifikat: ${certCode}`, width / 2, 550);

    // 6. Arabic Basmalah
    ctx.font = '400 52px "Scheherazade New", serif';
    ctx.fillStyle = '#081F14';
    ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', width / 2, 640);

    // 7. Statement Text
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475569';
    const statementText = isWakaf
        ? 'Pengurus Badan Wakaf Al-Fikri menyampaikan rasa terima kasih dan penghargaan setinggi-tingginya atas amanah wakaf tunai yang ditunaikan oleh:'
        : 'Pengurus Unit Pengumpul Zakat (UPZ) Al-Fikri menyampaikan rasa terima kasih dan penghargaan setinggi-tingginya atas amanah infaq/sedekah yang ditunaikan oleh:';
    ctx.fillText(statementText, width / 2, 710);

    // 8. Wakif / Recipient Name (Prominent & Large)
    const displayName = receipt.onBehalfOf
        ? receipt.onBehalfOf
        : receipt.donorDisplayName;
    ctx.font = 'bold 50px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(displayName, width / 2, 790);

    if (receipt.onBehalfOf) {
        ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#64748B';
        ctx.fillText(
            `(Ditunaikan melalui wakif: ${receipt.donorDisplayName})`,
            width / 2,
            830,
        );
    }

    // 9. Nominal Card Box (Centered)
    const boxW = 760;
    const boxH = 140;
    const boxX = width / 2 - boxW / 2;
    const boxY = receipt.onBehalfOf ? 865 : 840;

    ctx.fillStyle = '#F2F9EC';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.fill();
    ctx.strokeStyle = '#4F9A2A';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText('NILAI POKOK WAKAF DITERIMA UTUH 100%', width / 2, boxY + 45);

    ctx.font = '800 48px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#286119';
    ctx.fillText(formatRupiah(receipt.baseAmount), width / 2, boxY + 105);

    // 10. Program Title & Prayer Text
    const progY = boxY + boxH + 60;
    ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        `Untuk peruntukan program: ${receipt.programTitle}`,
        width / 2,
        progY,
    );

    ctx.font = 'italic 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
        "Semoga Allah Ta'ala menerima amal jariyah ini dan mengalirkan pahalanya tiada terputus.",
        width / 2,
        progY + 38,
    );

    // 11. Footer Signatures & Official Validation (Well-spaced, 3-column balanced layout)
    const footerY = 1190;
    const formattedDate = receipt.paidAtIso
        ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(
              new Date(receipt.paidAtIso),
          )
        : new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(
              new Date(),
          );

    // Left Column: Official Institution & Legal Decree
    ctx.textAlign = 'left';
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        isWakaf ? 'Badan Wakaf Al-Fikri Riau' : 'Unit Pengumpul Zakat Al-Fikri',
        200,
        footerY,
    );

    ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Yayasan Wakaf Islam Al-Fikri Riau', 200, footerY + 30);
    ctx.fillText('Nomor Referensi: ' + receipt.invoiceNo, 200, footerY + 60);
    ctx.fillText('Tanggal Terbit: ' + formattedDate, 200, footerY + 90);

    // Center Column: Official Verification QR Code (Generated locally offline)
    const verifTarget =
        receipt.verificationUrl ||
        `https://waqaf.alfikririau.sch.id/donasi/${receipt.publicCode}`;

    let qrImg: HTMLImageElement | null = null;
    try {
        const qrDataUrl = await QRCode.toDataURL(verifTarget, {
            width: 240,
            margin: 1,
            color: {
                dark: '#081F14',
                light: '#FFFFFF',
            },
        });
        const img = new Image();
        const qrPromise = new Promise<void>((res) => {
            img.onload = () => res();
            img.onerror = () => res();
            img.src = qrDataUrl;
        });
        await qrPromise;
        if (img.complete && img.naturalWidth > 0) {
            qrImg = img;
        }
    } catch {
        // Continue gracefully if local QR generation encounters an issue
    }

    const qrSize = 130;
    const qrX = width / 2 - qrSize / 2;
    const qrY = footerY - 15;

    // Clean white card behind QR code
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 12);
    ctx.fill();
    ctx.strokeStyle = '#D9A334';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (qrImg) {
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
    }

    ctx.textAlign = 'center';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText('Pindai untuk Verifikasi', width / 2, qrY + qrSize + 32);
    ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Dokumen Resmi Yayasan', width / 2, qrY + qrSize + 54);

    // Right Column: Chairperson Signature
    ctx.textAlign = 'right';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Ketua Yayasan & Nazhir Wakaf,', width - 200, footerY);

    ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
        width - 200,
        footerY + 75,
    );

    // Single clean signature underline
    ctx.strokeStyle = '#CBD4DF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width - 560, footerY + 88);
    ctx.lineTo(width - 200, footerY + 88);
    ctx.stroke();

    // Institution subtitle (clean single text, no duplicate overlay)
    ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
        isWakaf ? 'Badan Wakaf Al-Fikri Riau' : 'Unit Pengumpul Zakat Al-Fikri',
        width - 200,
        footerY + 115,
    );

    // 12. Bottom Authenticity Divider & Clean Label (Non-technical, user friendly)
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(200, 1460);
    ctx.lineTo(width - 200, 1460);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475569';
    const sealCode =
        receipt.securitySeal ||
        `AF-SEC-${receipt.invoiceNo.replace(/\D+/g, '')}-7C3D`;
    ctx.fillText(
        `Kode Keaslian Dokumen: ${sealCode}   ·   Tercatat Resmi di Sistem Yayasan Wakaf Islam Al-Fikri Riau`,
        width / 2,
        1495,
    );

    // Convert Canvas to High-Res PNG Blob and trigger download
    const certPrefix = isWakaf
        ? 'Sertifikat-Apresiasi-Wakaf'
        : 'Sertifikat-Apresiasi-Infaq';
    const { promise, resolve } = Promise.withResolvers<void>();
    canvas.toBlob((blob) => {
        if (blob) {
            triggerBlobDownload(blob, `${certPrefix}-${receipt.invoiceNo}.png`);
        }
        resolve();
    }, 'image/png');
    return promise;
}

/**
 * Generates an official high-resolution Kuitansi / Bukti Setoran Wakaf & Infaq (1600 x 2260 A4 Portrait)
 * directly as a downloadable PNG file.
 */
export async function downloadReceiptPng(
    receipt: PublicDonationReceipt,
): Promise<void> {
    const width = 1600;
    const height = 2260;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        throw new Error('Canvas 2D context not available');
    }

    // 1. Background Fill
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Border Frame
    ctx.strokeStyle = '#286119';
    ctx.lineWidth = 6;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    ctx.strokeStyle = '#D9A334';
    ctx.lineWidth = 2;
    ctx.strokeRect(50, 50, width - 100, height - 100);

    // 2. Official Header Letterhead
    const logoImg = await loadLogoImage();
    const logoSize = 110;
    if (logoImg.complete && logoImg.naturalWidth > 0) {
        ctx.drawImage(logoImg, 80, 80, logoSize, logoSize);
    }

    ctx.textAlign = 'left';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#286119';
    ctx.fillText('BADAN WAKAF AL-FIKRI', 215, 120);

    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        'YAYASAN WAKAF ISLAM AL-FIKRI RIAU (NAZHIR WAKAF UMAT)',
        215,
        152,
    );

    ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
        'SK Kemenkumham RI: AHU-6809.AH.01.04.TAHUN 2011 · Kemendikdasmen',
        215,
        180,
    );
    ctx.fillText(
        'Jl. Paus No. 74 A, Marpoyan Damai, Kota Pekanbaru, Riau · Telp. 0761-863587',
        215,
        205,
    );

    // Header Divider
    ctx.strokeStyle = '#081F14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(80, 230);
    ctx.lineTo(width - 80, 230);
    ctx.stroke();

    // 3. Receipt Title & Status Badge
    ctx.textAlign = 'center';
    ctx.font = '800 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText('KUITANSI BUKTI PENERIMAAN RESMI', width / 2, 310);

    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475569';
    ctx.fillText(
        `Setoran ${receipt.akadType === 'wakaf' ? 'Wakaf Tunai (Pokok Utuh)' : 'Infaq Sosial'}`,
        width / 2,
        345,
    );

    // Status Pill
    const pillW = 260;
    const pillH = 44;
    ctx.fillStyle = '#F2F9EC';
    ctx.beginPath();
    ctx.roundRect(width / 2 - pillW / 2, 370, pillW, pillH, 12);
    ctx.fill();
    ctx.strokeStyle = '#4F9A2A';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#286119';
    ctx.fillText('LUNAS TERVERIFIKASI', width / 2, 398);

    // 4. Details Table Block
    const tableX = 100;
    const tableY = 460;
    const tableW = width - 200;

    const rows = [
        ['Nomor Referensi Invoice', receipt.invoiceNo],
        [
            'Waktu Pembayaran',
            receipt.paidAtIso
                ? `${receipt.paidAtIso.replace('T', ' ').slice(0, 19)} WIB`
                : new Date().toLocaleString('id-ID'),
        ],
        ['Program Penerima Manfaat', receipt.programTitle],
        ['Nama Wakif / Donatur', receipt.donorDisplayName],
        ['Wakaf Atas Nama', receipt.onBehalfOf ?? '-'],
        [
            'Jenis Akad Syariah',
            receipt.akadType === 'wakaf'
                ? 'Wakaf Uang (Pokok Abadi)'
                : 'Infaq Sosial',
        ],
        ['Metode Pembayaran', receipt.paymentChannelCode.toUpperCase()],
        ['Nominal Pokok', formatRupiah(receipt.baseAmount)],
        ['Biaya Transaksi / Layanan', 'Rp 0 (Bebas Biaya)'],
        ['TOTAL PEMBAYARAN', formatRupiah(receipt.totalAmount)],
    ];

    let currentY = tableY;
    ctx.textAlign = 'left';

    rows.forEach(([label, value], idx) => {
        const isHeader = idx === rows.length - 1;
        const rowH = isHeader ? 60 : 48;

        // Row background
        ctx.fillStyle = isHeader
            ? '#EFF6EC'
            : idx % 2 === 0
              ? '#F8FAFC'
              : '#FFFFFF';
        ctx.fillRect(tableX, currentY, tableW, rowH);

        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1;
        ctx.strokeRect(tableX, currentY, tableW, rowH);

        // Label
        ctx.font = isHeader
            ? 'bold 22px "Plus Jakarta Sans", sans-serif'
            : '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isHeader ? '#081F14' : '#475569';
        ctx.fillText(label, tableX + 24, currentY + rowH / 2 + 7);

        // Value
        ctx.textAlign = 'right';
        ctx.font = isHeader
            ? 'bold 26px "Plus Jakarta Sans", sans-serif'
            : 'bold 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = isHeader ? '#286119' : '#10325E';
        ctx.fillText(value, tableX + tableW - 24, currentY + rowH / 2 + 7);
        ctx.textAlign = 'left';

        currentY += rowH;
    });

    // 5. Official Verification Box
    const verifyY = currentY + 40;
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(tableX, verifyY, tableW, 140, 16);
    ctx.fill();
    ctx.strokeStyle = '#CBD4DF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        'Catatan Hukum & Pernyataan Nazhir:',
        tableX + 24,
        verifyY + 38,
    );

    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText(
        '1. Pembayaran ini telah dibukukan secara otomatis ke kas Badan Wakaf Al-Fikri dan tercatat pada buku besar.',
        tableX + 24,
        verifyY + 68,
    );
    ctx.fillText(
        '2. Bukti setoran ini sah dan dapat diverifikasi secara daring pada portal https://alfikririau.sch.id/ melalui Cek Donasi.',
        tableX + 24,
        verifyY + 95,
    );

    // 6. Signatures Footer
    const footY = height - 320;

    // Left: Finance Officer
    ctx.textAlign = 'left';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Diverifikasi oleh Keuangan,', tableX + 20, footY);

    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText('Bendahara Badan Wakaf Al-Fikri', tableX + 20, footY + 110);

    ctx.strokeStyle = '#CBD4DF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tableX + 20, footY + 120);
    ctx.lineTo(tableX + 380, footY + 120);
    ctx.stroke();

    // Right: Foundation Stamp & Authority
    ctx.textAlign = 'right';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('Ketua Badan Wakaf Al-Fikri,', width - tableX - 20, footY);

    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#10325E';
    ctx.fillText(
        'H. Abdul Rasyid Suharto Pua Upa, M.Ed',
        width - tableX - 20,
        footY + 110,
    );

    ctx.strokeStyle = '#CBD4DF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width - tableX - 440, footY + 120);
    ctx.lineTo(width - tableX - 20, footY + 120);
    ctx.stroke();

    // Stamp Watermark in Center
    ctx.save();
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#286119';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(width / 2, footY + 55, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#286119';
    ctx.fillText('YAYASAN WAKAF ISLAM', width / 2, footY + 48);
    ctx.fillText('AL-FIKRI RIAU', width / 2, footY + 65);
    ctx.restore();

    const { promise, resolve } = Promise.withResolvers<void>();
    canvas.toBlob((blob) => {
        if (blob) {
            triggerBlobDownload(
                blob,
                `Kuitansi-Bukti-Setoran-${receipt.invoiceNo}.png`,
            );
        }
        resolve();
    }, 'image/png');
    return promise;
}
