import { esc, money } from './helpers.js';

const RATING_COPY = {
  5: ['A perfect little day', 'The room was warm, the cups were right, and people stayed longer than they meant to.'],
  4: ['A very good day', 'A few wobbles, but the regulars are already planning tomorrow.'],
  3: ['A steady day', 'The café found its rhythm. There is room to grow, and coffee to grow with.'],
  2: ['A long day', 'Some cups went cold. Tomorrow is a fresh pot. Be gentle with yourself.'],
  1: ['A quiet day', 'The doors were open and the lights were on. That still counts for something.'],
};

export class ReportUI {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.layer = null;
    this.onNext = null;
    this._key = (event) => {
      if (!this.layer) return;
      if (event.key === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        this.next();
      }
    };
  }

  show(data, onNext) {
    this.onNext = onNext;
    this.ui.markReport(true);
    this.app.audio.play('close', 0.6);
    const stars = Math.max(1, Math.min(5, data.stars || 1));
    const [title, copy] = RATING_COPY[stars] || RATING_COPY[3];
    const net = (data.revenue || 0) + (data.tips || 0) - (data.expenses || 0);
    const lines = [];
    for (const purchase of (data.purchases || []).slice(-6)) {
      lines.push(`<div class="report-line"><span class="line-dot"></span>Spent <b>${money(purchase.amount)}</b> on ${esc(purchase.label)}</div>`);
    }
    for (const beat of (data.storyBeats || [])) {
      lines.push(`<div class="report-line"><span class="line-dot"></span>A moment with <b>${esc(beat.customer || 'a regular')}</b> — ${esc(beat.title)}</div>`);
    }
    for (const unlock of (data.unlocks || [])) {
      lines.push(`<div class="report-line unlock"><span class="line-dot"></span><b>${esc(unlock)}</b></div>`);
    }
    if (data.newRecipes?.length) {
      for (const recipe of data.newRecipes) {
        lines.push(`<div class="report-line unlock"><span class="line-dot"></span><b>New recipe learned:</b> ${esc(recipe)}</div>`);
      }
    }
    if (data.newDesserts?.length) {
      lines.push(`<div class="report-line unlock"><span class="line-dot"></span><b>Tomorrow in the pastry case:</b> ${esc(data.newDesserts.join(', '))}</div>`);
    }
    if (data.rent) {
      lines.push(`<div class="report-line"><span class="line-dot"></span>Rent & utilities: <b>-${money(data.rent)}</b></div>`);
    }
    if (!lines.length) {
      lines.push('<div class="report-line"><span class="line-dot"></span>A quiet day with no entries in the ledger. The cat slept through most of it.</div>');
    }

    this.layer = document.createElement('div');
    this.layer.className = 'report-layer';
    this.layer.innerHTML = `
      <div class="report-card">
        <div class="report-header">
          <div>
            <div class="report-kicker">${data.early ? 'Closed a little early' : 'Closing time'} · Day ${data.day}</div>
            <h2>${data.early ? 'The lights go down' : 'That\'s a wrap'}</h2>
          </div>
          <div class="report-stamp">RUSH HOUR<br>DAY ${data.day}</div>
        </div>
        <div class="report-body">
          <div class="report-rating">
            <div class="rating-stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i < stars ? '' : 'dim'}">★</span>`).join('')}</div>
            <div class="rating-copy"><b>${title}</b>${copy}</div>
          </div>
          <div class="report-grid">
            <div class="report-stat"><span>Revenue</span><b class="good">${money(data.revenue)}</b></div>
            <div class="report-stat"><span>Tips</span><b class="good">${money(data.tips)}</b></div>
            <div class="report-stat"><span>Expenses</span><b class="bad">-${money(data.expenses)}</b></div>
            <div class="report-stat"><span>Net</span><b class="${net >= 0 ? 'good' : 'bad'}">${money(net)}</b></div>
            <div class="report-stat"><span>Served</span><b>${data.served}</b></div>
            <div class="report-stat"><span>Correct orders</span><b>${data.correct}</b></div>
            <div class="report-stat"><span>Pastries served</span><b>${data.dessertsSold || 0}</b></div>
            <div class="report-stat"><span>Special requests</span><b class="${(data.specialsOffered || 0) > (data.specialsFulfilled || 0) ? 'bad' : ''}">${data.specialsFulfilled || 0}/${data.specialsOffered || 0}</b></div>
            <div class="report-stat"><span>Lost guests</span><b class="${(data.lost || 0) > 0 ? 'bad' : ''}">${data.lost}</b></div>
            <div class="report-stat"><span>Reputation</span><b class="${data.repDelta >= 0 ? 'good' : 'bad'}">${data.repDelta >= 0 ? '+' : ''}${data.repDelta}</b></div>
          </div>
          <div class="report-lines">${lines.join('')}</div>
          <div class="report-lines" style="border-top:none;padding-top:0;max-height:26px">
            <div class="report-line"><span class="line-dot"></span>Drinks made: <b>${data.drinks}</b> · accuracy <b>${data.served ? `${Math.round((data.accuracy || 0) * 100)}%` : '—'}</b> · in the till: <b>${money(data.money)}</b></div>
          </div>
        </div>
        <div class="report-footer">
          <div class="report-note">${data.early ? 'You closed up early. The regulars will understand — they always do.' : 'The chairs are up, the machine is cooling down. The city is quieter now.'}<br>Day ${data.day + 1} starts with the 7 o'clock light.</div>
          <button class="btn primary" data-next>Open again <span class="key">↵</span></button>
        </div>
      </div>
    `;
    this.ui.reportLayer.append(this.layer);
    this.layer.querySelector('[data-next]').addEventListener('click', () => this.next());
    window.addEventListener('keydown', this._key);
  }

  next() {
    if (!this.layer) return;
    this.closeLayer();
    this.ui.markReport(false);
    const fn = this.onNext;
    this.onNext = null;
    fn?.();
  }

  closeLayer() {
    window.removeEventListener('keydown', this._key);
    this.layer?.remove();
    this.layer = null;
  }
}
