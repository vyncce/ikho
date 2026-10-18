import { jsPDF } from 'jspdf';
import type { DailyStationStat, RadioStation } from '@/types/radio';

export function exportCatalogAndStatsToPDF(
  stations: RadioStation[],
  favoriteIds: string[],
  listeningHistory: DailyStationStat[]
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let y = 20;

  // Header Banner (Slate 900)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 38, 'F');

  // Brand Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('ikho — Portail & Catalogue Radio', margin, 17);

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184);
  const generatedDate = new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  const customCount = stations.filter((s) => s.isCustom).length;
  doc.text(
    `Export généré le ${generatedDate} • ${stations.length} stations (${customCount} personnalisées, ${favoriteIds.length} favoris)`,
    margin,
    26
  );

  y = 48;

  // Section 1: Listening Summary
  const totalSeconds = listeningHistory.reduce((acc, item) => acc + item.secondsListened, 0);
  const totalMinutes = Math.round(totalSeconds / 60);

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(margin, y - 6, pageWidth - margin * 2, 22, 3, 3, 'F');

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Bilan Analytique d’Écoute', margin + 5, y + 1);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `Temps d'écoute cumulé : ${totalMinutes} min (${(totalSeconds / 3600).toFixed(1)} h) • Sessions enregistrées : ${listeningHistory.length}`,
    margin + 5,
    y + 9
  );

  y += 26;

  // Section 2: Stations Catalog
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text('Répertoire des Flux Radios', margin, y);
  y += 8;

  for (let i = 0; i < stations.length; i++) {
    const station = stations[i];
    if (!station) continue;

    if (y > pageHeight - 32) {
      doc.addPage();
      y = 20;
    }

    const isFav = favoriteIds.includes(station.id);

    // Card row background
    doc.setFillColor(i % 2 === 0 ? 248 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 252 : 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y - 4, pageWidth - margin * 2, 20, 2, 2, 'FD');

    // Title + badges
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    const badgePrefix = `${isFav ? '[★] ' : ''}${station.isCustom ? '[CUSTOM] ' : ''}`;
    doc.text(`${badgePrefix}${station.name}`, margin + 4, y + 2);

    // Metadata right side
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(79, 70, 229); // Indigo-600
    const metaText = `${station.category} • ${station.countryCode} • ${station.codec.toUpperCase()} ${station.bitrate ?? 128} kbps`;
    doc.text(metaText, pageWidth - margin - 4, y + 2, { align: 'right' });

    // Stream URL
    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    const truncatedUrl =
      station.streamUrl.length > 88
        ? `${station.streamUrl.slice(0, 85)}...`
        : station.streamUrl;
    doc.text(truncatedUrl, margin + 4, y + 9);

    // Tags
    if (station.tags.length > 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(16, 185, 129); // Emerald-500
      doc.text(`#${station.tags.slice(0, 4).join(' #')}`, pageWidth - margin - 4, y + 9, {
        align: 'right',
      });
    }

    y += 23;
  }

  doc.save('ikho-catalogue-radios.pdf');
}
