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
    guidance: 'Use one Audition Card per call. Talk through which choices fit each one.',
    choices: [
      ['Audition type', ['General audition', 'Dance call', 'Callback', 'Another audition'], false, [
        'General audition: first round. Dance call: focus on dance. Callback: invite performers back for a closer look.',
        'Another audition: give a different kind of call its own name.'
      ]],
      ['Method', ['In person', 'Video call', 'Self-tape'], false, [
        'In person: live at the venue. Video call: live online. Self-tape: a recording you review later.'
      ]],
      ['Booking type', ['Individual Appointment', 'Shared Appointment', 'Group Audition']],
      ['', ['Cattle Call', 'Assigned Appointment'], false, [
        'Individual Appointment: each performer books their own time and auditions alone.',
        'Shared Appointment: several performers book the same arrival time and audition one at a time.',
        'Group Audition: performers book a place and audition together.',
        'Cattle Call: drop in during advertised hours and wait your turn. Assigned Appointment: the team sets your time.'
      ]]
    ],
    notes: ['For each call, who can attend, and what date, time, and venue can we confirm?', 'When does booking close? If we accept self-tapes, when are they due?']
  },
  {
    title: 'Dayplanner', icon: 'navproductioncalendar.svg',
    guidance: 'Give yourselves time to reset the room, catch up if you run late, and actually have lunch.',
    notes: ['Who needs to be there, and can any calls run at the same time?', 'How long is each slot, how many can attend, and which slots will we release?']
  },
  {
    title: 'Roles', icon: 'Performer.svg',
    guidance: 'For each role, consider which skills, vocal range, or playing age matter for casting.',
    choices: [['Advertise', ['All roles', 'Selected roles'], true]],
    notes: ['Which roles are open? Record any requirements or roles to keep off the public page.']
  },
  {
    title: 'Questions', icon: 'speech-buble.svg',
    guidance: 'What would make your team say, \'I\'m glad we asked that\'?',
    choices: [['Form topics', ['Availability', 'Experience', 'Skills', 'Role preferences', 'Headshot']]],
    notes: ['Which answers must everyone provide? Are there any show-specific questions?']
  },
  {
    title: 'Materials', icon: 'Materials-shared-folder.svg',
    guidance: 'Agree on what a performer should be able to prepare on their own before audition day.',
    choices: [
      ['Preparation', ['Own pieces', 'Provide materials', 'Teach on the day']],
      ['Share', ['Sides', 'Sheet music', 'Backing tracks', 'Choreography']]
    ],
    notes: ['What varies by role or self-tape? Who prepares each item, and by when?']
  },
  {
    title: 'Public Page', icon: 'tablet-kiosk.svg',
    guidance: 'Think about what a family would ask you in the supermarket before they book.',
    choices: [['Page topics', ['Show overview', 'Schedule', 'Fees', 'Family duties', 'Access']]],
    notes: ['What attendance is required? What are the fees and due dates? Who answers access questions?']
  },
  {
    title: 'Go live', icon: 'Production Checklist.svg',
    guidance: 'Ask someone to try the preview as a first-time performer before the team signs off.',
    choices: [['Check', ['Preview page', 'Check booking', 'Check materials', 'Approve']]],
    notes: ['Who signs off and publishes? When and where do we share the link?']
  },
  {
    title: 'Decisions to follow up', icon: 'Checklist.svg',
    guidance: 'Still working something out? Jot down who\'ll take it and when you\'ll check back.',
    notes: ['Decision 1, owner, and due date', 'Decision 2, owner, and due date', 'Decision 3, owner, and due date']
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
    text('Put the kettle on. Talk it through, jot down what you decide, and give anything still open an owner.', left, 43);
    text(fillable ? 'Tick any boxes that apply. Choose one option per row of circles.' : 'Tick any boxes that apply. Mark one option per row of circles.', left, 48);
    let y = 53;

    for (const [index, section] of sections.slice(page * 4, page * 4 + 4).entries()) {
      doc.line(left, y, right, y);
      if (icons[section.icon]) doc.addImage(icons[section.icon], 'PNG', left, y + 3, 7, 7);
      const heading = index + page * 4 < 6 ? `${index + page * 4 + 1}. ${section.title}` : section.title;
      text(heading, left + 10, y + 8, 12, true);
      y += page === 0 ? 13 : 15;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const guidance = doc.splitTextToSize(section.guidance, width);
      text(guidance, left, y);
      y += guidance.length * 4 + (page === 0 ? 3 : 4);
      for (const row of section.choices || []) {
        choices(row, y);
        y += page === 0 ? 7 : 8;
        for (const explanation of row[3] || []) {
          text(explanation, left, y - 1, 9);
          y += 3.6;
        }
      }
      for (const label of section.notes) {
        response(label, y);
        y += 14;
      }
    }
    text(`${page + 1} / 2`, left, 289, 9);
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
