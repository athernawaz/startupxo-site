/* A made-up supplier and questionnaire, so the app can be explored without real documents. Nothing here is a real company. */
(function () {
  const docs = [
    { id: 'ex-policy', name: 'IT security policy', date: '2026-03-12', text: `# IT security policy, Eksempel Teknik ApS
1. Purpose and responsibility
This policy covers all employees, consultants and systems. The managing director owns the policy. The IT manager is responsible for daily security and reports to the management group every quarter.
The policy is reviewed and approved by management once a year.
2. Access
Every employee has a personal account. Shared accounts are not allowed.
Multi-factor authentication is required for email, remote access and all administrator accounts. The production planning system does not support it yet.
Access rights are given by role and approved by the nearest manager. The IT manager reviews all access rights twice a year.
When an employee leaves, all access is closed on the last working day.
3. Updates
Security updates for servers and computers are installed within 14 days. Critical updates are installed within 72 hours.
4. Encryption
All laptops have full disk encryption. Connections from outside the office use VPN.
5. Suppliers
New IT suppliers are approved by the IT manager. A data processing agreement is signed before a supplier gets access to personal data.` },
    { id: 'ex-backup', name: 'Backup og gendannelse', date: '2025-08-20', text: `# Backup og gendannelse
1. Hvad vi sikrer
Der tages backup af alle servere og af Microsoft 365 hver nat. En kopi gemmes i et andet datacenter i Danmark, adskilt fra vores eget netværk.
2. Hvor længe
Daglige kopier gemmes i 30 dage. Månedlige kopier gemmes i 12 måneder.
3. Test
Gendannelse bør testes en gang om året. IT-chefen fører en liste over tests.` },
    { id: 'ex-incident', name: 'Incident plan', date: '2026-06-02', text: `# Incident plan
1. Report
Employees report a suspected incident to the IT manager at once, by phone. The IT manager decides within one hour if the plan is started.
2. Roles
The IT manager leads the work. The managing director handles contact with customers and authorities.
3. Customers
Customers who are affected are told within 24 hours after we have confirmed an incident.
4. Learning
After every incident we write a short report with the cause and what we change.` },
    { id: 'ex-staff', name: 'Staff handbook, IT chapter', date: '2026-01-15', text: `# Staff handbook: IT
1. Training
All new employees complete a course in IT security during their first month. A short refresher is held every autumn.
2. Equipment
Employees lock their screen when they leave their desk. Lost equipment is reported to the IT manager the same day.
3. AI tools
Employees may use the company's approved AI assistant. Customer data must not be entered in other AI tools.` }
  ];
  const P = 'ex-policy', B = 'ex-backup', I = 'ex-incident', S = 'ex-staff', nm = Object.fromEntries(docs.map(d => [d.id, d.name]));
  const YN = ['Yes', 'Partly', 'No'];
  // [section, question, choice, verdict, support, answer, quotes, missing, topic, why, approved]
  const rows = [
    ['Governance', 'Do you have an information security policy that is approved by management?', 'Yes', 'yes', 'full', 'Yes. Our IT security policy covers all employees, consultants and systems. Management reviews and approves it once a year.', [[P, 'The policy is reviewed and approved by management once a year.'], [P, 'This policy covers all employees, consultants and systems.']], '', 0, '', 1],
    ['Governance', 'Who is responsible for information security in your company?', 'Yes', 'yes', 'full', 'The managing director owns the policy. The IT manager is responsible for daily security and reports to the management group every quarter.', [[P, 'The managing director owns the policy. The IT manager is responsible for daily security and reports to the management group every quarter.']], '', 0, '', 1],
    ['Governance', 'Are you certified under ISO 27001 or a similar standard?', '', 'no', null, '', [], 'A certificate, or a decision on which standard the company follows.', 0, ''],
    ['Access', 'Is multi-factor authentication used for all systems?', 'Partly', 'yes', 'full', 'We require multi-factor authentication for email, remote access and all administrator accounts. Our production planning system does not support it yet.', [[P, 'Multi-factor authentication is required for email, remote access and all administrator accounts. The production planning system does not support it yet.']], 'Multi-factor authentication, or another protection, for the production planning system.', 1, ''],
    ['Access', 'How often do you review user access rights?', 'Yes', 'yes', 'full', 'The IT manager reviews all access rights twice a year.', [[P, 'The IT manager reviews all access rights twice a year.']], '', 1, '', 1],
    ['Access', 'Is access removed when an employee leaves?', 'Yes', 'yes', 'full', 'Yes. All access is closed on the last working day.', [[P, 'When an employee leaves, all access is closed on the last working day.']], '', 1, ''],
    ['Backup', 'Do you take backups, and are they kept apart from your own network?', 'Yes', 'yes', 'full', 'Yes. We back up all servers and Microsoft 365 every night. A copy is kept in another data centre in Denmark, separate from our own network.', [[B, 'Der tages backup af alle servere og af Microsoft 365 hver nat. En kopi gemmes i et andet datacenter i Danmark, adskilt fra vores eget netværk.']], '', 2, ''],
    ['Backup', 'Do you test that data can be restored at least once a year?', 'Partly', 'yes', 'partial', 'We test restoring data once a year, and the IT manager keeps a list of the tests.', [[B, 'Gendannelse bør testes en gang om året. IT-chefen fører en liste over tests.']], 'A dated record of the latest restore test.', 2, 'The document says that restoring should be tested once a year. It does not show that a test was done.'],
    ['Incidents', 'Do you have a documented plan for security incidents?', 'Yes', 'yes', 'full', 'Yes. Our incident plan describes how incidents are reported, who leads the work and how we learn from them.', [[I, 'Employees report a suspected incident to the IT manager at once, by phone.'], [I, 'The IT manager leads the work.'], [I, 'After every incident we write a short report with the cause and what we change.']], '', 3, '', 1],
    ['Incidents', 'How quickly will you tell us about an incident that affects us?', 'Yes', 'yes', 'full', 'We tell affected customers within 24 hours after we have confirmed an incident.', [[I, 'Customers who are affected are told within 24 hours after we have confirmed an incident.']], '', 3, ''],
    ['Incidents', 'Has the incident plan been tested in the last 12 months?', '', 'no', null, '', [], 'A test of the incident plan, with the date, who took part and what was learned.', 3, ''],
    ['Updates', 'How fast do you install critical security updates?', 'Yes', 'yes', 'full', 'We install critical updates within 72 hours and other security updates within 14 days.', [[P, 'Security updates for servers and computers are installed within 14 days. Critical updates are installed within 72 hours.']], '', 8, ''],
    ['Updates', 'Do you run vulnerability scans or penetration tests?', '', 'no', null, '', [], 'A yearly vulnerability scan by an outside party, with a short report.', 8, ''],
    ['People', 'Do employees receive training in IT security?', 'Yes', 'yes', 'full', 'Yes. New employees complete a course during their first month, and we hold a short refresher every autumn.', [[S, 'All new employees complete a course in IT security during their first month. A short refresher is held every autumn.']], '', 6, ''],
    ['Suppliers', 'Do you check the security of your own suppliers every year?', 'Partly', 'partly', 'partial', 'The IT manager approves new IT suppliers. We sign a data processing agreement before a supplier gets access to personal data.', [[P, 'New IT suppliers are approved by the IT manager. A data processing agreement is signed before a supplier gets access to personal data.']], 'A yearly check of the most important suppliers.', 5, 'New suppliers are approved, but no yearly check is described.'],
    ['AI', 'Do you have rules for how employees use AI tools with our data?', 'Yes', 'yes', 'full', 'Yes. Employees may use our approved AI assistant. They must not enter customer data in other AI tools.', [[S, "Employees may use the company's approved AI assistant. Customer data must not be entered in other AI tools."]], '', 10, '']
  ];
  const meta = { id: 'example', example: true, name: 'Supplier security questionnaire', customer: 'Example Energy', due: '2027-01-15', lang: 'en', by: '', source: 'xlsx', fileName: 'supplier-questionnaire.xlsx', docIds: docs.map(d => d.id), n: rows.length, updated: '2026-12-22T09:00:00.000Z', gaps: {}, state: 'done', signed: null };
  const sheet = [{ bold: 1, cells: ['No.', 'Area', 'Question', 'Answer', 'Comments and documentation'] }], choices = {};
  const qs = rows.map((r, i) => {
    sheet.push({ cells: [String(i + 1), r[0], r[1]] }); choices['D' + (i + 2)] = YN.join(',');
    const draft = { verdict: r[3], answer: r[5], choice: r[2], quotes: r[6].map(([d, quote]) => ({ docId: d, doc: nm[d], quote })), missing: r[7], topic: XP.TOPICS[r[8]], support: r[4] || (r[3] === 'no' ? 'none' : null), why: r[9], lost: 0 };
    return { id: 'x' + (i + 1), n: i + 1, ref: '', section: r[0], text: r[1], options: YN, at: { path: 'xl/worksheets/sheet1.xml', sheet: 'Questionnaire', a: 'D' + (i + 2), c: 'E' + (i + 2) }, draft,
      final: r[10] ? { answer: r[5], choice: r[2], kind: 'proof', edited: false, by: 'Example Person', at: '2026-12-22T09:00:00.000Z' } : null };
  });
  const first = JSON.stringify({ meta, qs });
  window.XP_EXAMPLE = { docs, fresh: () => JSON.parse(first), file: () => XP_FILES.make(sheet, [6, 14, 60, 12, 60], choices) };
})();
