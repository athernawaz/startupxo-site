/* A made-up morning at a made-up company, so XO Watch can be tried without customer data. Same company as the sample report. Nothing here is a real customer or result. */
window.XW_DATA = {
  company: 'Eksempel Industri A/S', now: '10:40',
  people: {
    karen: { name: 'Karen Dahl', role: 'Customer service manager', standin: 'Jonas Riis', minutes: 30 },
    lars: { name: 'Lars Bech', role: 'Finance manager', standin: 'Ida Holm', minutes: 20 },
    sofie: { name: 'Sofie Krag', role: 'Service manager', standin: 'Emil Frost', minutes: 15 }
  },
  // today: done alone, decided by a person. window/limit: mistakes allowed in the last N tasks it did alone. trend: mistakes in that window, last 14 working days.
  agents: [
    { id: 'order', name: 'Order agent', job: 'Enters customer orders from email and PDF', owner: 'karen', unit: 'orders', alone: 17, person: 4, check: 2, window: 400, limit: 4, trend: [3, 3, 2, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 2], until: '31 January 2027', drill: '9 December: stopped in 20 seconds', fallback: 'customer service enters the orders by hand',
      steps: [['Enter an order that matches the agreement', 0], ['Send the customer an order confirmation', 0], ['Enter an unusual quantity', 1], ['Use a new delivery address', 1], ['Give a discount', 2]],
      nov: { tasks: 1260, alone: 882, mistakes: 4, min: 6 } },
    { id: 'invoice', name: 'Invoice agent', job: 'Matches supplier invoices with orders', owner: 'lars', unit: 'invoices', alone: 12, person: 6, check: 1, window: 400, limit: 8, trend: [4, 4, 5, 5, 4, 4, 3, 3, 4, 4, 5, 4, 4, 4], until: '28 February 2027', drill: '2 December: stopped in 35 seconds', fallback: 'finance matches the invoices by hand',
      steps: [['Book an invoice that matches the order', 0], ['Ask a supplier for missing details', 1], ['Book an invoice with a difference', 1], ['Change bank details', 2], ['Pay', 2]],
      nov: { tasks: 900, alone: 540, mistakes: 5, min: 5 } },
    { id: 'manual', name: 'Service manual agent', job: 'Answers technicians from our own manuals', owner: 'sofie', unit: 'questions', alone: 29, person: 1, check: 3, window: 200, limit: 4, trend: [1, 1, 1, 2, 2, 2, 3, 3, 2, 2, 2, 3, 3, 3], until: '31 January 2027', drill: '11 December: stopped in 15 seconds', fallback: 'technicians call the service team',
      steps: [['Answer from a manual, with the page', 0], ['Answer when two manuals disagree', 1], ['Answer about safety equipment', 1], ['Answer without a source', 2]],
      nov: { tasks: 640, alone: 602, mistakes: 6, min: 5 } }
  ],
  // two choices each; the first is what the agent suggests
  decisions: [
    { id: 'd1', agent: 'order', at: '10:31', title: '400 pump seals instead of 40?', why: 'The quantity is ten times higher than usual.', facts: [['The order says', '400 pump seals'], ['Customer 118 usually buys', '40, five times this year']], a: ['Ask the customer first', 'asked customer 118 to confirm 400 pump seals'], b: ['Enter 400 as written', 'entered 400 pump seals as written'] },
    { id: 'd2', agent: 'invoice', at: '10:22', title: 'A supplier has new bank details', why: 'Changing bank details is not the agent\'s job.', facts: [['The invoice says', 'A new account number'], ['Our supplier file says', 'Same account since 2019']], a: ['Call the supplier on the number we have', 'will call the supplier on the known number'], b: ['Hold the invoice', 'put the invoice on hold'] },
    { id: 'd3', agent: 'order', at: '10:14', title: 'Deliver to an address we do not know?', why: 'The agent may not use a new address alone.', facts: [['The order says', 'A building site in Vejle'], ['Customer 42 has', 'Two addresses on file, both in Kolding']], a: ['Ask the customer to confirm', 'asked customer 42 to confirm the new address'], b: ['Use the new address', 'approved the new address for customer 42'] },
    { id: 'd4', agent: 'manual', at: '09:58', title: 'No manual for a machine from 2009', why: 'The agent found no source, so it did not answer.', facts: [['The technician asks', 'How tight should the bolts on the drive shaft be?'], ['The manuals cover', 'Models from 2012 and later']], a: ['Pass it to the service team', 'passed the question to the service team'], b: ['Add the missing manual', 'asked for the 2009 manual to be added'] },
    { id: 'd5', agent: 'order', at: '09:47', title: 'The price is 8% below the agreement', why: 'Price and agreement do not match.', facts: [['The order says', 'DKK 1,840 each'], ['The agreement says', 'DKK 2,000 each until 31 March']], a: ['Enter the agreed price and tell the customer', 'entered the agreed price and told customer 77'], b: ['Accept the lower price', 'accepted DKK 1,840 for customer 77'] },
    { id: 'd6', agent: 'invoice', at: '09:20', title: 'The invoice is DKK 500 higher than the order', why: 'The agent may book differences up to DKK 100.', facts: [['The invoice says', 'DKK 12,400'], ['The order says', 'DKK 11,900, freight not mentioned']], a: ['Ask the supplier why', 'asked the supplier to explain DKK 500'], b: ['Approve the difference', 'approved a difference of DKK 500'] }
  ],
  // [time, agent, person or null, text]
  log: [
    ['10:38', 'order', null, 'Entered an order from customer 203: 12 filters'],
    ['10:36', 'manual', null, 'Answered a question about oil change, page 41'],
    ['10:31', 'order', null, 'Stopped at an order from customer 118 and asked Karen Dahl'],
    ['10:29', 'invoice', null, 'Matched an invoice with order 5512'],
    ['10:12', 'order', 'karen', 'Approved a rush delivery for customer 9'],
    ['10:05', 'invoice', 'lars', 'Rejected an invoice sent twice'],
    ['09:58', 'manual', null, 'Found no source and asked Sofie Krag'],
    ['09:41', 'manual', 'sofie', 'Answered a question about a safety valve'],
    ['09:33', 'order', 'karen', 'Corrected a customer number'],
    ['09:15', 'invoice', 'lars', 'Approved a new supplier'],
    ['08:40', 'order', null, 'Started the day. All controls passed'],
    ['08:40', 'invoice', null, 'Started the day. All controls passed'],
    ['08:40', 'manual', null, 'Started the day. All controls passed']
  ],
  bad: [
    ['10:41', 'A control finds a wrong quantity in an order from customer 231. Mistake 3 of 4 allowed.'],
    ['10:42', 'Second wrong order from customer 231. Mistake 4 of 4 allowed.'],
    ['10:43', 'Third wrong order. That is mistake 5, so the order agent stops itself.'],
    ['10:43', 'The three orders are held before they reach the warehouse.'],
    ['10:43', 'Karen Dahl and stand-in Jonas Riis get a message. New orders go to customer service.']
  ],
  badDecision: { id: 'bad', agent: 'order', at: '10:43', min: 5, title: 'The order agent has stopped itself', why: 'It made 5 mistakes in the last 400 orders. The limit is 4.', facts: [['What happened', 'Customer 231 has a new order form, and the agent read cartons as pieces'], ['What is safe now', 'The three wrong orders are held. The other orders today passed the control']], a: ['Start again, but send customer 231 to a person', 'started the order agent again. Orders from customer 231 go to a person'], b: ['Keep it stopped', 'kept the order agent stopped until the form is tested'] }
};
