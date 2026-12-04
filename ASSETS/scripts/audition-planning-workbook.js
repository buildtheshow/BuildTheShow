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
    guidance: 'Use the key to choose an audition type, method, and booking type for each card below.',
    key: [
      ['Audition type', ['General audition', 'Dance call', 'Callback', 'Custom audition 1', 'Custom audition 2', 'Custom audition 3'], false, [
        'First round', 'Focus on dance', 'Invite performers back', null, null, null
      ], ['Auditions.svg', 'Choreography.svg', 'Star.svg', 'CreativeTeam-Director.svg', 'CreativeTeam-Director.svg', 'CreativeTeam-Director.svg']],
      ['Method', ['In person', 'Video call', 'Self-tape'], false, [
        'Live at the venue', 'Live online', 'Review a recording later'
      ], ['Department-production-and-rehearsal-support.svg', 'VideoCall.svg', 'SelfTape.svg']],
      ['Booking type', ['Individual Appointment', 'Shared Appointment', 'Group Audition', 'Cattle Call', 'Assigned Appointment'], false, [
        'Book a solo time', 'Arrive together, take turns', 'Audition together', 'Drop in and wait your turn', 'The team sets your time'
      ], ['audition-booking-type-owntime.svg', 'audition-booking-type-sharedarrival.svg', 'audition-booking-type-groupsession.svg', 'audition-booking-type-walkin.svg', 'audition-booking-type-assigned time.svg']]
    ],
    cardTables: true,
    pairedNotes: ['Booking closes (date and time)', 'Self-tapes due (if offered)']
  },
  {
    title: 'Dayplanner', icon: 'navproductioncalendar.svg',
    guidance: 'Plan the breaks for each audition day.',
    table: {
      id: 'break',
      instruction: 'Give each break its own row. Include lunch or dinner if needed.',
      columns: [['Date', 35], ['Break', 65], ['Start time', 40], ['Length (minutes)', 40]],
      rowHeight: 7
    }
  },
  {
    title: 'Roles', icon: 'Performer.svg',
    guidance: 'For each role, consider which skills, vocal range, or playing age matter for casting.',
    choices: [['Advertise', ['All roles', 'Selected roles'], true]],
    notes: [
      ['Which roles are open for auditions?', 2],
      ['Does any role have a specific casting requirement? Write the role and requirement.', 2],
      'Which roles, if any, should stay off the public page?'
    ]
  },
  {
    title: 'Questions', icon: 'speech-buble.svg',
    guidance: 'Choose one per row. Required means every performer must answer to sign up.',
    questionPlan: true
  },
  {
    title: 'Materials', icon: 'Materials-shared-folder.svg',
    guidance: 'Name each Audition Card and choose its main approach. Use Notes for any extra details.',
    materialsPlan: true,
    notes: [['Materials notes', 2]]
  },
  {
    title: 'Public Page', icon: 'tablet-kiosk.svg',
    guidance: 'Write down the details families need before they decide to audition.',
    noteGroups: [
      {
        title: 'Performer ages',
        notes: ['Minimum and maximum ages, if applicable']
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

export function buildWorkbook(PDF, { production, organisation, icons = {}, fillable, questionDefaults = window.BTSAuditionQuestions.defaults }) {
  const doc = new PDF({ format: 'a4', unit: 'mm' });
  doc.setProperties({ title: `${organisation} - ${production} - Audition Planning Guide`, author: 'Build The Show' });
  const left = 15;
  const right = 195;
  const width = right - left;
  let fieldNumber = 0;
  doc.setTextColor(0);
  doc.setDrawColor(0);
  doc.setLineWidth(0.2);

  function text(value, x, y, size = 10, bold = false, align = 'left') {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.text(value, x, y, { align });
  }

  function choices([label, options, single, descriptions, optionIcons], y, reference = false) {
    text(label, left, y, 10, true);
    if (!reference) text(single ? 'Choose one' : 'Select all that apply', left, y + 4, 8);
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
        if (index && index % 3 === 0) y += reference ? 13 : 10;
      }
      if (reference) doc.rect(x - 3, y - 5, columnWidth - 2, 11.5);
      const icon = icons[optionIcons?.[index]];
      if (icon) doc.addImage(icon, 'PNG', x - 1, y - 3.25, 8, 8);
      const textX = x + (reference ? 8.5 : 5);
      text(option, textX, y, reference ? 9.25 : 10, Boolean(descriptions));
      if (!reference) {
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
      }
      if (!descriptions) {
        x += doc.getTextWidth(option) + 9;
      } else if (descriptions[index] === null) {
        const nameWidth = x + columnWidth - 7 - textX;
        doc.line(textX, y + 5, textX + nameWidth, y + 5);
        if (fillable) {
          const name = new doc.AcroFormTextField();
          name.fieldName = option + ' name';
          name.Rect = [textX, y + 0.5, nameWidth, 4.5];
          name.fontSize = 9;
          doc.addField(name);
        }
      } else {
        text(descriptions[index], textX, y + 4, 9);
      }
    }
    if (group) group.setAppearance(doc.AcroFormAppearance.RadioButton.Circle);
    return y + (descriptions ? 14 : 8);
  }

  function response(label, y, lines = 1, x = left, fieldWidth = width) {
    text(label, x, y);
    const height = lines * 7;
    for (let line = fillable ? lines : 1; line <= lines; line++) {
      doc.line(x, y + 2 + line * 7, x + fieldWidth, y + 2 + line * 7);
    }
    if (fillable) {
      const field = new doc.AcroFormTextField();
      field.fieldName = `answer-${++fieldNumber}-${label}`;
      field.Rect = [x, y + 2, fieldWidth, height];
      field.multiline = lines > 1;
      field.fontSize = 10;
      doc.addField(field);
    }
    return y + height + 7;
  }

  function radioTable(questions, y, title, { writeIn = false, id = 'signup-question', statuses = ['Skip', 'Optional', 'Required'], columnWidth = 19 } = {}) {
    const statusCenters = statuses.map((_, index) => right - (statuses.length - index - 0.5) * columnWidth);
    const promptRight = right - statuses.length * columnWidth - 1;
    text(title, left, y, 11, true);
    statuses.forEach((label, index) => text(label, statusCenters[index], y, 9, true, 'center'));
    for (const [key, question] of questions) {
      if (!writeIn) doc.line(left, y + 2, right, y + 2);
      let rowHeight = 9;
      if (!writeIn) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        const lines = doc.splitTextToSize(question, promptRight - left);
        text(lines, left, y + 8);
        rowHeight += (lines.length - 1) * 4;
      } else {
        text(question, left, y + 8, 9, true);
        doc.line(left + 27, y + 9, promptRight, y + 9);
        if (fillable) {
          const field = new doc.AcroFormTextField();
          field.fieldName = `${id}-${key}-text`;
          field.Rect = [left + 27, y + 4, promptRight - left - 27, 5];
          field.fontSize = 9;
          doc.addField(field);
        }
      }

      let group;
      if (fillable) {
        group = new doc.AcroFormRadioButton();
        group.fieldName = `${id}-${key}-status`;
        doc.addField(group);
      }
      statuses.forEach((status, column) => {
        const x = statusCenters[column];
        doc.circle(x, y + 6, 1.75);
        if (group) group.createOption(status.replaceAll(' ', '-')).Rect = [x - 1.75, y + 4.25, 3.5, 3.5];
      });
      if (group) group.setAppearance(doc.AcroFormAppearance.RadioButton.Circle);
      y += rowHeight;
    }
    return y + 4;
  }

  function planningTable({ id, instruction, columns, rowHeight = 8 }, y) {
    text(instruction, left, y);
    let x = left;
    for (const [label, columnWidth] of columns) {
      text(label, x + 2, y + 7, 9, true);
      for (let row = 0; row < 4; row++) {
        const top = y + 9 + row * rowHeight;
        doc.rect(x, top, columnWidth, rowHeight);
        if (fillable) {
          const field = new doc.AcroFormTextField();
          field.fieldName = `${id}-${row + 1}-${label}`;
          field.Rect = [x + 1, top + 1, columnWidth - 2, rowHeight - 2];
          field.fontSize = 9;
          doc.addField(field);
        }
      }
      x += columnWidth;
    }
    return y + 16 + 4 * rowHeight;
  }

  function auditionCards(y) {
    const rows = [
      [['Audition name', 0, 0.59], ['Audition type', 0.59, 0.41]],
      [['Method', 0, 0.41], ['Booking type', 0.41, 0.59]],
      [['Date', 0, 0.40], ['Start time', 0.40, 0.30], ['End time', 0.70, 0.30]],
      [['Location', 0, 1]]
    ];
    const gap = 6;
    const cardWidth = (width - gap) / 2;
    const cardHeight = 62;
    const headerHeight = 7;
    const rowHeight = 13;
    const inset = 3;
    const writingWidth = cardWidth - 2 * inset;
    for (let card = 1; card <= 4; card++) {
      const x = left + ((card - 1) % 2) * (cardWidth + gap);
      const top = y - 3 + Math.floor((card - 1) / 2) * (cardHeight + gap);
      doc.rect(x, top, cardWidth, cardHeight);
      doc.setFillColor(0);
      doc.rect(x, top, cardWidth, headerHeight, 'F');
      doc.setTextColor(255);
      text(`Audition Card ${card}`, x + inset, top + 4.8, 10, true);
      doc.setTextColor(0);
      for (const [index, fields] of rows.entries()) {
        const rowTop = top + headerHeight + index * rowHeight;
        doc.line(x + inset, rowTop + rowHeight, x + cardWidth - inset, rowTop + rowHeight);
        for (const [label, offset, fraction] of fields) {
          const fieldX = x + inset + offset * writingWidth;
          text(label, fieldX, rowTop + 4.2, 8);
          if (fillable) {
            const field = new doc.AcroFormTextField();
            field.fieldName = `audition-${card}-${label}`;
            field.Rect = [fieldX, rowTop + 4.8, fraction * writingWidth - 2, rowHeight - 5.2];
            field.fontSize = 10;
            doc.addField(field);
          }
        }
      }
    }
    return y + 2 * cardHeight + gap + 2;
  }

  const builtInQuestions = Object.entries(questionDefaults).map(([key, [, title]]) => [key, title.replaceAll('’', "'")]);
  const pageSections = [[0], [1, 2, 3], [3, 4], [5], []];
  for (const [page, sectionIndices] of pageSections.entries()) {
    if (page) doc.addPage();
    const coverHeader = page === 0;
    const center = left + width / 2;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const productionLines = doc.splitTextToSize(`${organisation} - ${production}`, width - 10);
    const identity = productionLines.slice(0, 2);
    if (productionLines.length > 2) identity[1] = identity[1].slice(0, -3).trimEnd() + '...';

    const identityY = coverHeader ? 25 : 22;
    const headerBottom = identityY + 3 + (identity.length - 1) * 4;
    doc.rect(left, 8, width, headerBottom - 8);
    text('BUILD THE SHOW', center, 12, 8, true, 'center');
    text(identity, center, 17, 10, false, 'center');
    text('Audition Planning Guide', center, headerBottom - 3, coverHeader ? 18 : 12, true, 'center');
    let y = headerBottom + 6;

    if (!sectionIndices.length) {
      text('Notes', left, y + 8, 14, true);
      const lineHeight = 8;
      for (let lineY = y + 20, line = 1; lineY <= 278; lineY += lineHeight, line++) {
        doc.line(left, lineY, right, lineY);
        if (fillable) {
          const field = new doc.AcroFormTextField();
          field.fieldName = `Notes line ${line}`;
          field.Rect = [left, lineY - lineHeight + 1, width, lineHeight - 1];
          field.fontSize = 10;
          doc.addField(field);
        }
      }
    }

    for (const index of sectionIndices) {
      const section = sections[index];
      if (icons[section.icon]) doc.addImage(icons[section.icon], 'PNG', left, y + 3, 7, 7);
      const heading = `${index + 1}. ${section.title}${section.questionPlan && page === 2 ? " (continued)" : ""}`;
      text(heading, left + 10, y + 8, 14, true);
      y += page === 0 ? 16 : 14;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      const guidance = doc.splitTextToSize(section.guidance, width);
      text(guidance, left, y);
      y += guidance.length * 4 + 4;
      for (const row of section.choices || []) y = choices(row, y);
      if (section.key) {
        const keyTop = y - 4;
        doc.setFillColor(0);
        doc.rect(left - 2, keyTop, width + 4, 7, 'F');
        doc.setTextColor(255);
        text('Reference key', left + 1, y + 1, 11, true);
        doc.setTextColor(0);
        y += 10;
        for (const row of section.key) y = choices(row, y, true);
        doc.rect(left - 2, keyTop, width + 4, y - keyTop - 4);
        y += 4;
      }
      if (section.cardTables) y = auditionCards(y);
      if (section.table) y = planningTable(section.table, y);
      if (section.questionPlan) {
        const continuing = page === 2;
        const questions = continuing ? builtInQuestions.slice(6) : builtInQuestions.slice(0, 6);
        y = radioTable(questions, y, continuing ? 'Pre-written questions (continued)' : 'Pre-written questions');
        if (continuing) {
          const customQuestions = [['1', 'Question 1'], ['2', 'Question 2'], ['3', 'Question 3']];
          y = radioTable(customQuestions, y + 5, 'Additional questions', { writeIn: true, statuses: ['Optional', 'Required'] });
        }
      }
      if (section.materialsPlan) {
        const cards = Array.from({ length: 4 }, (_, index) => [index + 1, `Audition Card ${index + 1}`]);
        y = radioTable(cards, y, 'Preparation', {
          writeIn: true, id: 'materials', statuses: ['Own piece', 'Share materials', 'Teach on the day'], columnWidth: 28
        });
        y += 4;
      }
      if (page === 0) y += 3;
      if (section.pairedNotes) {
        const gap = 8;
        const fieldWidth = (width - gap) / 2;
        const [first, second] = section.pairedNotes;
        response(first, y, 1, left, fieldWidth);
        y = response(second, y, 1, left + fieldWidth + gap, fieldWidth);
      }
      for (const group of section.noteGroups || [{ notes: section.notes || [] }]) {
        if (group.title) {
          doc.setFillColor(0);
          doc.rect(left, y - 3, width, 7, 'F');
          doc.setTextColor(255);
          text(group.title, left + 3, y + 1.8, 11, true);
          doc.setTextColor(0);
          y += 9;
        }
        for (const note of group.notes) {
          const [label, lines] = Array.isArray(note) ? note : [note];
          y = response(label, y, lines);
        }
      }
    }
    text(`${page + 1} / ${pageSections.length}`, left, 289, 9);
    text("Build The Show", right, 289, 9, false, "right");
  }
  return doc;
}

export async function saveAuditionPlanningWorkbook(options) {
  const [PDF, icons] = await Promise.all([
    loadPdfLibrary(),
    Promise.all([...new Set(sections.flatMap(({ icon, key }) => [icon, ...(key || []).flatMap(row => row[4] || [])]))]
      .map(async icon => [icon, await readIcon(icon)]))
  ]);
  const doc = buildWorkbook(PDF, { ...options, icons: Object.fromEntries(icons) });
  const filename = [options.organisation, options.production, 'Audition Planning Guide']
    .map(part => String(part ?? '').replace(/[<>:"/\\|?*]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' - ');
  doc.save(`${filename} - ${options.fillable ? 'Fillable' : 'Printable'}.pdf`);
}
