let pdfLibrary;

function loadPdfLibrary() {
  if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  pdfLibrary ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => {
      if (window.jspdf?.jsPDF) resolve(window.jspdf.jsPDF);
      else reject(new Error('PDF library unavailable'));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('PDF library could not load'));
    };
    document.head.append(script);
  }).catch(error => {
    pdfLibrary = null;
    throw error;
  });
  return pdfLibrary;
}

async function readArtwork(url) {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const image = await createImageBitmap(await response.blob());
    const scale = Math.min(1, 900 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return { data: canvas.toDataURL('image/png'), ratio: canvas.width / canvas.height };
  } catch {
    return null;
  }
}

export function buildWorkbook(PDF, { production, organisation, artwork, topics, fillable }) {
  const doc = new PDF({ format: 'a4', unit: 'mm' });
  doc.setProperties({ title: 'Audition Planning Workbook', author: 'Build The Show' });
  const purple = '#572e88';
  const left = 17;
  const width = 176;
  let fieldNumber = 0;

  function text(value, y, size = 11, bold = false, color = '#25202a', maxWidth = width) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color);
    const lines = doc.splitTextToSize(value, maxWidth);
    doc.text(lines, left, y);
    return y + lines.length * size * 0.43;
  }

  function response(label, y, height) {
    const top = text(label, y, 10, true) + 2;
    doc.setDrawColor('#b9b4bd');
    if (fillable) {
      const field = new doc.AcroFormTextField();
      field.fieldName = `answer-${++fieldNumber}`;
      field.Rect = [left, top, width, height];
      field.multiline = true;
      field.fontSize = 10;
      doc.addField(field);
      doc.rect(left, top, width, height);
    } else {
      for (let line = 7; line <= height; line += 7) doc.line(left, top + line, left + width, top + line);
    }
    return top + height + 8;
  }

  function heading(title, label) {
    text('BUILD THE SHOW', 18, 12, true, purple);
    text(label, 29, 10, true, purple);
    return text(title, 41, 22, true, purple) + 8;
  }

  let y = heading('Audition Planning Workbook', 'PRODUCTION TEAM');
  y = text(production, y, 17, true, purple) + 4;
  y = text(organisation, y, 12) + 7;
  if (artwork && y < 195) {
    const imageWidth = Math.min(123, 118 * artwork.ratio);
    const imageHeight = Math.min(118, 120, 215 - y, imageWidth / artwork.ratio);
    doc.addImage(artwork.data, 'PNG', left, y, imageHeight * artwork.ratio, imageHeight);
    y += imageHeight + 12;
  }
  text('Use this workbook to plan with your team. Record your decisions, assign responsibilities, and bring any outstanding questions to your next meeting.', y);

  for (const topic of topics) {
    for (let offset = 0; offset < topic.questions.length; offset += 5) {
      doc.addPage();
      y = heading(topic.title, topic.label + (offset ? ' (continued)' : ''));
      if (!offset) y = text(topic.description, y) + 9;
      for (const question of topic.questions.slice(offset, offset + 5)) y = response(question, y, 28);
    }
  }

  doc.addPage();
  y = heading('Decisions and next steps', 'PRODUCTION TEAM');
  y = response('Outstanding decisions', y, 49);
  y = response('Responsibilities and deadlines', y, 49);
  response('Additional notes', y, 63);

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    text(`Build The Show  |  Audition Planning Workbook  |  ${page} / ${pages}`, 286, 9, false, purple);
  }
  return doc;
}

export async function saveAuditionPlanningWorkbook(options) {
  const [PDF, artwork] = await Promise.all([loadPdfLibrary(), readArtwork(options.artworkUrl)]);
  const doc = buildWorkbook(PDF, { ...options, artwork });
  const filename = options.production.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'production';
  doc.save(`${filename}-audition-planning-${options.fillable ? 'fillable' : 'printable'}.pdf`);
}
