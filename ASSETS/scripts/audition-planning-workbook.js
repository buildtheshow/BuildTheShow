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
    guidance: 'Use one Audition Card per call. Here, mark the options you plan to use across all calls.',
    choices: [
      ['Audition type', ['General audition', 'Dance call', 'Callback', 'Another audition'], false, [
        'First round', 'Focus on dance', 'Invite performers back', 'Name your own call'
      ]],
      ['Method', ['In person', 'Video call', 'Self-tape'], false, [
        'Live at the venue', 'Live online', 'Review a recording later'
      ]],
      ['Booking type', ['Individual Appointment', 'Shared Appointment', 'Group Audition', 'Cattle Call', 'Assigned Appointment'], false, [
        'Book a solo time', 'Arrive together, take turns', 'Audition together', 'Drop in and wait your turn', 'The team sets your time'
      ]]
    ],
    table: {
      id: 'audition',
      instruction: 'Give each audition its own row. If it runs on multiple dates, use a row for each date.',
      columns: [['Audition', 52], ['Date', 24], ['Start time', 22], ['End time', 22], ['Location', 60]]
    },
    notes: ['When does booking close? If we accept self-tapes, when are they due?']
  },
  {
    title: 'Dayplanner', icon: 'navproductioncalendar.svg',
    guidance: 'Look at each audition day and decide what breaks the team needs.',
    choices: [['Meal breaks', ['Lunch', 'Dinner']]],
    notes: ['How many breaks do we need in total, including meals?', 'How long should each break be?']
  },
  {
    title: 'Roles', icon: 'Performer.svg',
    noteLines: 4,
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
    guidance: 'Use one block per Audition Card. Think about songs, script excerpts (sides), backing tracks, or choreography.',
    materials: true
  },
  {
    title: 'Public Page', icon: 'tablet-kiosk.svg',
    guidance: 'Write down the details families need before they decide to audition.',
    noteGroups: [
      {
        title: 'About the show',
        notes: [
          ['Show synopsis', 2],
          'Performer ages (minimum and maximum, if applicable)',
          'Character details to show in the Character List'
        ]
      },
      {
        title: 'Venues and cast commitments',
        notes: [
          'Rehearsal venue (name and address)',
          'Performance venue (name and address)',
          'Cast commitments (rehearsals, performances, and attendance expectations)'
        ]
      },
      {
        title: 'Fees & Costs',
        notes: ['Amount and what it covers', 'Payment due date']
      },
      {
        title: 'FAQ',
        notes: ['FAQ question 1', ['Answer 1', 2], 'FAQ question 2', ['Answer 2', 2]]
      }
    ]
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

  function choices([label, options, single, descriptions], y) {
    text(label, left, y, 10, true);
    text(single ? 'Choose one' : 'Select all that apply', left, y + 4, 8);
    const optionStart = left + 27;
    const columnWidth = (right - optionStart) / 3;
    let x = optionStart;
    let group;
    if (fillable && single) {
      group = new doc.AcroFormRadioButton();
      group.fieldName = `choice-${++fieldNumber}-${label}`;
      doc.addField(group);
    }
    for (const [index, option] of options.entries()) {
      if (descriptions) {
        x = optionStart + (index % 3) * columnWidth;
        if (index && index % 3 === 0) y += 10;
      }
      text(option, x + 5, y, 10, Boolean(descriptions));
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
      if (descriptions) text(descriptions[index], x + 5, y + 4, 9);
      else x += doc.getTextWidth(option) + 9;
    }
    if (group) group.setAppearance(doc.AcroFormAppearance.RadioButton.Circle);
    return y + (descriptions ? 14 : 8);
  }

  function response(label, y, lines = 1) {
    text(label, left, y);
    const height = lines * 7;
    for (let line = fillable ? lines : 1; line <= lines; line++) {
      doc.line(left, y + 2 + line * 7, right, y + 2 + line * 7);
    }
    if (fillable) {
      const field = new doc.AcroFormTextField();
      field.fieldName = `answer-${++fieldNumber}-${label}`;
      field.Rect = [left, y + 2, width, height];
      field.multiline = lines > 1;
      field.fontSize = 10;
      doc.addField(field);
    }
    return y + height + 7;
  }

  function planningTable({ id, instruction, columns }, y) {
    text(instruction, left, y);
    let x = left;
    for (const [label, columnWidth] of columns) {
      text(label, x + 2, y + 7, 9, true);
      for (let row = 0; row < 4; row++) {
        const top = y + 9 + row * 8;
        doc.rect(x, top, columnWidth, 8);
        if (fillable) {
          const field = new doc.AcroFormTextField();
          field.fieldName = `${id}-${row + 1}-${label}`;
          field.Rect = [x + 1, top + 1, columnWidth - 2, 6];
          field.fontSize = 9;
          doc.addField(field);
        }
      }
      x += columnWidth;
    }
    return y + 48;
  }

  function materialsPlan(y) {
    function line(label, name, x, baseline, lineWidth, labelWidth, bold = false) {
      text(label, x, baseline, 10, bold);
      doc.line(x + labelWidth, baseline + 0.6, x + lineWidth, baseline + 0.6);
      if (fillable) {
        const field = new doc.AcroFormTextField();
        field.fieldName = name;
        field.Rect = [x + labelWidth, baseline - 4.5, lineWidth - labelWidth, 5];
        field.fontSize = 10;
        doc.addField(field);
      }
    }

    for (let card = 1; card <= 4; card++) {
      doc.line(left, y, right, y);
      line(`Audition Card ${card}`, `materials-${card}-card`, left, y + 8, width, 31, true);
      line('What should performers prepare?', `materials-${card}-prepare`, left, y + 17, width, 59);
      line('What will we send them in advance?', `materials-${card}-share`, left, y + 26, width, 59);
      line('What will we teach at the audition?', `materials-${card}-teach`, left, y + 35, width, 59);
      line('Who gets it ready?', `materials-${card}-owner`, left, y + 44, 105, 32);
      line('Ready by', `materials-${card}-due`, left + 112, y + 44, 68, 17);
      y += 51;
    }
  }

  const pageStarts = [0, 2, 4, 5];
  for (const [page, firstSection] of pageStarts.entries()) {
    if (page) doc.addPage();
    text('BUILD THE SHOW', left, 14, 9, true);
    text('Audition Planning Workbook', left, 25, 20, true);
    doc.setFontSize(10);
    const productionLines = doc.splitTextToSize(`${production} | ${organisation}`, width);
    const identity = productionLines.slice(0, 2);
    if (productionLines.length > 2) identity[1] += '...';
    text(identity, left, 33);
    text('Talk through each section and write down what you agree on.', left, 43);
    let y = page === 0 ? 53 : 49;

    const pageSections = sections.slice(firstSection, pageStarts[page + 1]);
    for (const [index, section] of pageSections.entries()) {
      doc.line(left, y, right, y);
      if (icons[section.icon]) doc.addImage(icons[section.icon], 'PNG', left, y + 3, 7, 7);
      const heading = `${firstSection + index + 1}. ${section.title}`;
      text(heading, left + 10, y + 8, 12, true);
      y += page === 0 ? 16 : 14;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const guidance = doc.splitTextToSize(section.guidance, width);
      text(guidance, left, y);
      y += guidance.length * 4 + 4;
      for (const row of section.choices || []) y = choices(row, y);
      if (section.table) y = planningTable(section.table, y);
      if (section.materials) materialsPlan(y);
      if (page === 0) y += 3;
      for (const group of section.noteGroups || [{ notes: section.notes || [] }]) {
        if (group.title) {
          text(group.title, left, y, 11, true);
          y += 7;
        }
        for (const note of group.notes) {
          const [label, lines] = Array.isArray(note) ? note : [note, section.noteLines];
          y = response(label, y, lines);
        }
      }
    }
    text(`${page + 1} / ${pageStarts.length}`, left, 289, 9);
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
