import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { logger } from '../config/logger.js';

export const generateSummaryPdf = async (paperSummary, originalFileName = 'Paper_Summary.pdf') => {
  try {
    const pdfDoc = await PDFDocument.create();
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

    const primaryColor = rgb(0.39, 0.28, 0.88); // Purple / Indigo
    const textColor = rgb(0.12, 0.14, 0.18);
    const mutedColor = rgb(0.45, 0.48, 0.54);
    const lineColor = rgb(0.85, 0.87, 0.90);

    let page = pdfDoc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();
    let y = height - 50;

    const checkPageBreak = (neededHeight) => {
      if (y - neededHeight < 50) {
        page = pdfDoc.addPage([595.28, 841.89]);
        y = height - 50;
        // Sub-header for subsequent pages
        page.drawText('BrainSpark AI — Research Paper Summary', {
          x: 50,
          y: y,
          size: 9,
          font: helveticaOblique,
          color: mutedColor,
        });
        y -= 25;
      }
    };

    // Header Branding
    page.drawText('BrainSpark AI — PaperBrain Academic Summary', {
      x: 50,
      y: y,
      size: 10,
      font: helveticaBold,
      color: primaryColor,
    });
    y -= 15;

    // Title
    const titleText = paperSummary.title || originalFileName;
    page.drawText(titleText.substring(0, 85), {
      x: 50,
      y: y,
      size: 16,
      font: helveticaBold,
      color: textColor,
    });
    y -= 20;

    // Horizontal separator
    page.drawLine({
      start: { x: 50, y: y },
      end: { x: width - 50, y: y },
      thickness: 1,
      color: lineColor,
    });
    y -= 20;

    const drawSection = (heading, content) => {
      if (!content) return;
      checkPageBreak(60);

      page.drawText(heading.toUpperCase(), {
        x: 50,
        y: y,
        size: 11,
        font: helveticaBold,
        color: primaryColor,
      });
      y -= 16;

      if (Array.isArray(content)) {
        for (const item of content) {
          checkPageBreak(30);
          page.drawText(`• ${item.substring(0, 110)}`, {
            x: 60,
            y: y,
            size: 9.5,
            font: helvetica,
            color: textColor,
          });
          y -= 14;
        }
      } else {
        // Multi-line wrap
        const words = content.split(' ');
        let currentLine = '';
        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          if (testLine.length > 95) {
            checkPageBreak(18);
            page.drawText(currentLine, {
              x: 50,
              y: y,
              size: 9.5,
              font: helvetica,
              color: textColor,
            });
            y -= 14;
            currentLine = word;
          } else {
            currentLine = testLine;
          }
        }
        if (currentLine) {
          checkPageBreak(18);
          page.drawText(currentLine, {
            x: 50,
            y: y,
            size: 9.5,
            font: helvetica,
            color: textColor,
          });
          y -= 14;
        }
      }
      y -= 12;
    };

    drawSection('1. Plain English Summary', paperSummary.plain_summary);
    drawSection('2. Problem & Research Gap', paperSummary.problem);
    drawSection('3. Methodology & Architecture', paperSummary.methodology);
    drawSection('4. Key Findings & Empirical Data', paperSummary.key_findings);
    drawSection('5. Limitations & Potential Biases', paperSummary.limitations);
    drawSection('6. Practical Real-World Applications', paperSummary.applications);
    drawSection('7. Academic Conclusion & Impact', paperSummary.conclusion);

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  } catch (error) {
    logger.error(`Error generating PDF summary: ${error.message}`);
    throw error;
  }
};
