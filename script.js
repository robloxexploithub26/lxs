(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#4fe6ef', '#ffc93c', '#55d13f', '#b58cff'];

  const inviteCode = 'lewendayxspricc';
  const countElements = {
    members: document.querySelectorAll('[data-discord-members]'),
    presence: document.querySelectorAll('[data-discord-presence]')
  };
  const status = document.querySelector('[data-discord-status]');

  async function refreshDiscordCounts() {
    try {
      const response = await fetch(`https://discord.com/api/v10/invites/${inviteCode}?with_counts=true`, {
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error(`Discord API returned ${response.status}`);
      const invite = await response.json();
      if (typeof invite.approximate_member_count !== 'number' ||
          typeof invite.approximate_presence_count !== 'number') {
        throw new Error('Discord count fields missing');
      }
      countElements.members.forEach(el => el.textContent = invite.approximate_member_count.toLocaleString());
      countElements.presence.forEach(el => el.textContent = invite.approximate_presence_count.toLocaleString());
      if (status) status.textContent = 'Live Discord counts';
    } catch (error) {
      if (status) status.textContent = 'Discord counts unavailable';
      console.warn('Could not refresh Discord counts:', error);
    }
  }

  refreshDiscordCounts();
  setInterval(refreshDiscordCounts, 5 * 60 * 1000);

  // Floating pixel blocks in the background
  const c = document.getElementById('sky'), x = c.getContext('2d');
  let blocks = [];
  function size() {
    c.width = innerWidth; c.height = innerHeight;
    blocks = Array.from({ length: Math.min(70, innerWidth / 14) }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      s: 3 + Math.random() * 8, v: .15 + Math.random() * .6,
      col: colors[Math.random() * 4 | 0], p: Math.random() * 6 }));
  }
  function draw(t) {
    x.clearRect(0, 0, c.width, c.height);
    for (const b of blocks) {
      b.y -= b.v; if (b.y < -12) b.y = c.height + 12;
      x.globalAlpha = .18 + .18 * Math.sin(t / 700 + b.p);
      x.fillStyle = b.col; x.fillRect(b.x, b.y, b.s, b.s);
    }
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener('resize', size); size(); draw(0);

  // Scroll pop-in
  if (!still && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }));
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }

  // Banner tilt
  const f = document.querySelector('.frame');
  if (f) {
    f.addEventListener('pointermove', e => {
      if (still) return;
      const r = f.getBoundingClientRect();
      f.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg)`;
    });
    f.addEventListener('pointerleave', () => f.style.transform = '');
  }

  // Confetti from the gift
  document.getElementById('gift')?.addEventListener('click', e => {
    if (still) return;
    const r = e.currentTarget.getBoundingClientRect();
    for (let i = 0; i < 60; i++) {
      const d = document.createElement('i');
      d.className = 'confetti';
      d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colors[i % 4]}`;
      document.body.appendChild(d);
      const a = Math.random() * 6.28, m = 60 + Math.random() * 180;
      d.animate([{ transform: 'none', opacity: 1 },
        { transform: `translate(${Math.cos(a) * m}px,${Math.sin(a) * m + 120}px) rotate(540deg)`, opacity: 0 }],
        { duration: 900 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.6,1)' }).onfinish = () => d.remove();
    }
  });

  // Copy buttons
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const label = b.textContent;
    const done = t => { b.textContent = t; setTimeout(() => b.textContent = label, 1600); };
    const manual = () => {
      getSelection().selectAllChildren(b.previousElementSibling); done('Selected, now copy');
    };
    navigator.clipboard ? navigator.clipboard.writeText(b.dataset.copy).then(() => done('Copied!'), manual) : manual();
  }));
})();
