const crud = require('./crud');
const STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];
module.exports = crud({
  table: 'leads',
  fields: ['name', 'email', 'phone', 'company', 'source', 'notes', 'value', 'status', 'priority', 'follow_up'],
  search: ['name', 'email', 'phone', 'company'],
  filters: ['status'],
  defaults: { priority: 0, value: 0 },
  validate: b => (!STATUSES.includes(b.status) ? 'Choose a valid status.' : isNaN(Number(b.value ?? 0)) ? 'Value must be a number.' : !Number.isInteger(Number(b.priority ?? 0)) || b.priority < 0 || b.priority > 3 ? 'Priority must be 0 to 3.' : b.follow_up && !/^\d{4}-\d{2}-\d{2}$/.test(b.follow_up) ? 'Follow-up must be a date.' : null)
});
