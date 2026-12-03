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

const sections = [
  {
    title: 'Audition Cards', icon: 'Auditions.svg',
    guidance: 'Plan each call separately. Decide who it is for and how those performers will get a spot.',
    choices: [
      ['Calls', ['Open call', 'Invitation', 'Dance call', 'Callbacks', 'Self-tapes']],
      ['Sign-up', ['Book a time', 'Team assigns time', 'Walk-in'], true]
    ],
    notes: ['Who can attend each call?', 'When and where? When does sign-up close?']
  },
  {
    title: 'Dayplanner', icon: 'navproductioncalendar.svg',
    guidance: 'Work out how many performers you can see. Leave time for breaks, room resets, and running late.',
    choices: [['Format', ['Individual', 'Group', 'Both'], true]],
    notes: ['Who is on the panel? Which rooms are available?', 'Minutes per slot, group size, and time to hold back']
  },
  {
    title: 'Roles', icon: 'Performer.svg',
    guidance: 'Agree on what each role really needs, such as vocal range, movement skills, or playing age.',
    choices: [['Advertise', ['All roles', 'Selected roles'], true]],
    notes: ['Which roles are we casting? What are the must-have requirements?']
  },
  {
    title: 'Questions', icon: 'speech-buble.svg',
    guidance: 'Which answers will help the panel prepare or make a casting decision? Make those questions required only if you need the answer from everyone.',
    choices: [['Ask about', ['Availability', 'Experience', 'Skills', 'Role preferences', 'Headshot']]],
    notes: ['Which answers are required? What else does the panel need?']
  },
  {
    title: 'Materials', icon: 'Materials-shared-folder.svg',
    guidance: 'Picture what a performer needs to practise at home. Agree on what to share before auditions and what you\'ll teach on the day.',
    choices: [
      ['Preparation', ['Own pieces', 'Provide materials', 'Teach on the day']],
      ['Share', ['Sides', 'Sheet music', 'Backing tracks', 'Choreography']]
    ],
    notes: ['What varies by role or self-tape? Who owns it, and when is it ready?']
  },
  {
    title: 'Public Page', icon: 'tablet-kiosk.svg',
    guidance: 'Think like a family deciding whether to sign up. What dates, costs, or commitments could affect their decision?',
    choices: [['Cover', ['Dates and commitment', 'Fees', 'Family expectations', 'Access']]],
    notes: ['What must families know before signing up? Who can answer questions?']
  },
  {
    title: 'Go live', icon: 'Production Checklist.svg',
    guidance: 'Open the preview as a performer would. Check they can find their audition, understand how to sign up, and access what they need to prepare.',
    choices: [['Check', ['Preview page', 'Check booking', 'Check materials', 'Approve']]],
    notes: ['Who signs off and publishes? When and where do we share the link?']
  },
  {
    title: 'Decisions to follow up', icon: 'Checklist.svg',
    guidance: 'If something needs a follow-up, agree on who will get the answer and when the team needs it.',
    notes: ['Decision, owner, and due date', 'Decision, owner, and due date']
  }
];

async function readIcon(filename) {
  const icon = new Image();
  icon.src = `/ASSETS/Images/Icons/${encodeURIComponent(filename)}`;
  await icon.decode();
  const canvas = document.createElement('canvas');
  const size = 96;
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  const scale = size / Math.max(icon.naturalWidth, icon.naturalHeight);
  const width = icon.naturalWidth * scale;
  const height = icon.naturalHeight * scale;
  context.drawImage(icon, (size - width) / 2, (size - height) / 2, width, height);
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = '#000';
  context.fillRect(0, 0, size, size);
  return canvas.toDataURL('image/png');
}

export function buildWorkbook(PDF, { production, organisation, icons = {}, fillable }) {
  const doc = new PDF({ format: 'a4', unit: 'mm' });
  doc.setProperties({ title: 'Audition Planning Workbook', author: 'Build The Show' });
  const left = 15;
  const right = 195;
  const width = right - left;
  let fieldNumber = 0;
  doc.setTextColor(0);
  doc.setDrawColor(0);
  doc.setLineWidth(0.2);

  function text(value, x, y, size = 10, bold = false) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.text(value, x, y);
  }

  function choices([label, options, single], y) {
    text(label, left, y, 10, true);
    let x = left + 27;
    let group;
    if (fillable && single) {
      group = new doc.AcroFormRadioButton();
      group.fieldName = `choice-${++fieldNumber}-${label}`;
      doc.addField(group);
    }
    for (const [index, option] of options.entries()) {
      text(option, x + 5, y, 10);
      const rect = [x, y - 3, 3.5, 3.5];
      if (single) {
        doc.circle(x + 1.75, y - 1.25, 1.75);
        if (group) group.createOption(`Option${index + 1}`).Rect = rect;
      } else {
        doc.rect(...rect);
        if (fillable) {
          const box = new doc.AcroFormCheckBox();
          box.fieldName = `choice-${++fieldNumber}-${option}`;
          box.value = box.appearanceState = 'Off';
          box.Rect = rect;
          doc.addField(box);
        }
      }
      x += doc.getTextWidth(option) + 9;
    }
    if (group) group.setAppearance(doc.AcroFormAppearance.RadioButton.Circle);
  }

  function response(label, y) {
    text(label, left, y);
    doc.line(left, y + 9, right, y + 9);
    if (fillable) {
      const field = new doc.AcroFormTextField();
      field.fieldName = `answer-${++fieldNumber}-${label}`;
      field.Rect = [left, y + 2, width, 7];
      field.fontSize = 10;
      doc.addField(field);
    }
  }

  for (let page = 0; page < 2; page++) {
    if (page) doc.addPage();
    text('BUILD THE SHOW', left, 14, 9, true);
    text('Audition Planning Workbook', left, 25, 20, true);
    doc.setFontSize(10);
    const productionLines = doc.splitTextToSize(`${production} | ${organisation}`, width);
    const identity = productionLines.slice(0, 2);
    if (productionLines.length > 2) identity[1] += '...';
    text(identity, left, 33);
    text(fillable ? 'Tick all that apply. Choose one where you see circles.' : 'Tick all that apply. Circle one where you see circles.', left, 46);
    let y = 53;

    for (const [index, section] of sections.slice(page * 4, page * 4 + 4).entries()) {
      doc.line(left, y, right, y);
      if (icons[section.icon]) doc.addImage(icons[section.icon], 'PNG', left, y + 3, 7, 7);
      const heading = index + page * 4 < 6 ? `${index + page * 4 + 1}. ${section.title}` : section.title;
      text(heading, left + 10, y + 8, 12, true);
      y += 15;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const guidance = doc.splitTextToSize(section.guidance, width);
      text(guidance, left, y);
      y += guidance.length * 4 + 4;
      for (const row of section.choices || []) {
        choices(row, y);
        y += 8;
      }
      for (const label of section.notes) {
        response(label, y);
        y += 15;
      }
    }
    text(`${page + 1} / 2`, left, 286, 9);
  }
  return doc;
}

export async function saveAuditionPlanningWorkbook(options) {
  const [PDF, icons] = await Promise.all([
    loadPdfLibrary(),
    Promise.all(sections.map(async ({ icon }) => [icon, await readIcon(icon)]))
  ]);
  const doc = buildWorkbook(PDF, { ...options, icons: Object.fromEntries(icons) });
  const filename = options.production.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'production';
  doc.save(`${filename}-audition-planning-${options.fillable ? 'fillable' : 'printable'}.pdf`);
}
