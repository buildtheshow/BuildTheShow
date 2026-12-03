const workbookTopics = [
  {
    title: "Planning your auditions",
    label: "Audition Cards",
    description: "This is where you'll decide what your auditions look like, who can attend and how performers will take part.",
    questions: [
      "What types of auditions are we holding? General auditions, dance calls, callbacks or something else?",
      "Who can attend each audition?",
      "When and where will auditions take place?",
      "Will performers audition individually or in groups?",
      "How much time do we need with each performer or group?",
      "How many performers can we accommodate?",
      "How will performers register or book their audition?",
      "Will we accept self-tapes?",
      "Are there any eligibility requirements?"
    ]
  },
  {
    title: "Organising your audition day",
    label: "Dayplanner",
    description: "Once you've decided how your auditions will run, you can organise the actual day. Your audition slots are automatically generated based on the information you've entered in Audition Cards.",
    questions: [
      "Are we running different auditions at the same time?",
      "When does our audition team need to arrive?",
      "When will we take lunch, coffee and bathroom breaks?",
      "Do we need time between auditions to discuss performers or reset the room?",
      "Are there any times when auditions cannot take place?",
      "Do we need to allow extra time for anything?"
    ]
  },
  {
    title: "Building your cast",
    label: "Roles",
    description: "Your character list will be used throughout the casting process, so it's worth building the full list now, even if you're not advertising every role.",
    questions: [
      "Which characters are we casting?",
      "How would we describe each character?",
      "What level of involvement does each role have in the show?",
      "Are there specific character age ranges?",
      "Are there specific vocal ranges or voice types?",
      "What acting, singing or dance skills are needed?",
      "Are there any other performer requirements?",
      "Are there roles we aren't advertising publicly?"
    ]
  },
  {
    title: "Getting to know your performers",
    label: "Questions",
    description: "Think about what information your team needs to make casting decisions. We've already put together a selection of questions to help you get started, and you can add your own.",
    questions: [
      "What do we need to know about each performer?",
      "Do we need performers to provide a headshot?",
      "What previous performance experience would we like to know about?",
      "What availability and scheduling conflicts do we need to know about?",
      "Do we need to know about any special skills?",
      "What casting preferences should we ask about?",
      "Are there any questions specific to our production?",
      "Which questions must performers answer, and which can be optional?"
    ]
  },
  {
    title: "Preparing for auditions",
    label: "Materials",
    description: "Give performers the information and materials they need to arrive feeling prepared and ready to audition.",
    questions: [
      "What should performers prepare in advance?",
      "Will performers choose their own audition pieces?",
      "Will we provide music, sides or choreography?",
      "Will everyone use the same materials, or will they be role-specific?",
      "Will any materials be provided on the audition day instead?",
      "Who is responsible for preparing each set of materials?",
      "Will self-tape performers need different materials?",
      "When will these materials be ready to share?"
    ]
  },
  {
    title: "Getting the word out",
    label: "Public Page",
    description: "Your public audition page brings everything together. Think about what performers and families need to know before deciding whether to audition.",
    questions: [
      "What should performers know about our show?",
      "Are there any participation fees or additional costs?",
      "What commitment are we expecting from our cast?",
      "What should performers know about rehearsals and performances?",
      "Which character details should we share publicly?",
      "Are there any expectations around volunteering or family involvement?",
      "What questions do we find ourselves answering every production?",
      "Is there anything else performers should know before signing up?"
    ]
  }
];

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

export function buildWorkbook(PDF, { production, organisation, artwork, fillable }) {
  const doc = new PDF({ format: 'a4', unit: 'mm' });
  doc.setProperties({ title: 'Audition Planning Workbook', author: 'Build The Show' });
  const purple = '#572e88';
  const left = 17;
  const width = 176;
  let fieldNumber = 0;

  function text(value, y, size = 11, bold = false, color = '#25202a', maxWidth = width, x = left) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color);
    const lines = doc.splitTextToSize(value, maxWidth);
    doc.text(lines, x, y);
    return y + lines.length * size * 0.43;
  }

  function response(label, y, height, checklist = false) {
    const inset = checklist ? 7 : 0;
    if (checklist) {
      doc.setDrawColor(purple);
      doc.rect(left, y - 3, 3.5, 3.5);
      if (fillable) {
        const check = new doc.AcroFormCheckBox();
        check.fieldName = `discussed-${fieldNumber + 1}`;
        check.value = check.appearanceState = 'Off';
        check.Rect = [left, y - 3, 3.5, 3.5];
        doc.addField(check);
      }
    }
    const top = text(label, y, 10, true, '#25202a', width - inset, left + inset) + 2;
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

  for (const topic of workbookTopics) {
    for (let offset = 0; offset < topic.questions.length; offset += 5) {
      doc.addPage();
      y = heading(topic.title, topic.label + (offset ? ' (continued)' : ''));
      if (!offset) y = text(topic.description, y) + 9;
      for (const question of topic.questions.slice(offset, offset + 5)) y = response(question, y, 23, true);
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
