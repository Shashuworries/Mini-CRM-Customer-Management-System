const ICONS = {
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/>',
  board: '<rect x="3" y="3" width="5" height="18" rx="1.5"/><rect x="10" y="3" width="5" height="12" rx="1.5"/><rect x="17" y="3" width="4" height="8" rx="1.5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-5 4 3 5-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
};
document.querySelectorAll('[data-i]').forEach(e => e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[e.dataset.i]}</svg>`);

// Scroll reveal
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .15 });
document.querySelectorAll('.rv').forEach((e, i) => { e.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(e); });

// Animated pipeline preview (sample data)
const STAGES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won'];
const deals = [['Sharma Textiles', '₹4.2 L', 0], ['Kaveri Pumps', '₹2.8 L', 0], ['Nova Polymers', '₹6.5 L', 1], ['Desai Exports', '₹3.1 L', 1],
  ['Lotus Pharma', '₹8.4 L', 2], ['Indus Steel', '₹12 L', 3], ['Meru Motors', '₹5.6 L', 4], ['Arora Foods', '₹1.9 L', 0]].map(([n, v, s]) => ({ n, v, s }));
let fresh = -1;
function draw() {
  $board.innerHTML = STAGES.map((st, i) => `<div class="mcol" style="--c:var(--${st})"><h4><span><i></i>${st}</span><span>${deals.filter(d => d.s === i).length}</span></h4>
    ${deals.map((d, k) => d.s === i ? `<div class="deal ${k === fresh ? 'fresh' : ''}" style="--c:var(--${st})"><b>${d.n}</b><span>${d.v}</span></div>` : '').join('')}</div>`).join('');
  const won = deals.filter(d => d.s === 4).length;
  $foot.innerHTML = `<span>Sample data · deals move on their own</span><span><b>${won}</b> won this round</span>`;
}
const $board = document.getElementById('board'), $foot = document.getElementById('mfoot');
draw();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => {
  const open = deals.map((d, k) => k).filter(k => deals[k].s < 4);
  if (!open.length) { deals.forEach((d, k) => d.s = [0, 0, 1, 1, 2, 3, 4, 0][k]); fresh = -1; return draw(); }
  fresh = open[Math.floor(Math.random() * open.length)]; deals[fresh].s++; draw();
}, 1900);
