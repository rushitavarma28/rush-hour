import { esc, icon } from './helpers.js';

export class DialogueUI {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.open = false;
    this.opts = null;
    this.lines = [];
    this.index = 0;
    this.typing = false;
    this.typingTimer = null;
    this.fullText = '';
    this.shownText = '';
    this.layer = null;
    this.completed = false;
    this.epilogue = false;
    this.pendingRewards = [];
    this._key = (event) => this.onKey(event);
  }

  show(opts) {
    this.close(true);
    this.opts = opts;
    this.lines = [...(opts.lines || [])];
    this.index = 0;
    this.completed = false;
    this.epilogue = false;
    this.pendingRewards = [];
    this.open = true;
    this.ui.markDialogue(true);
    this.layer = document.createElement('div');
    this.layer.className = 'dialogue-layer';
    this.layer.innerHTML = `
      <div class="dialogue-box" role="dialog" aria-label="Conversation">
        <div class="dialogue-portrait"><img alt="" /></div>
        <div class="dialogue-name-row">
          <span class="dialogue-name"></span>
          <span class="dialogue-role"></span>
        </div>
        <div class="dialogue-text"></div>
        <div class="dialogue-choices"></div>
        <button class="x-btn dialogue-close" aria-label="Close conversation">×</button>
        <div class="dialogue-next">${this.app.layout?.isTouchLike ? 'tap to continue' : 'click or <b>Space</b>'} <span class="caret-down"></span></div>
      </div>
    `;
    this.ui.dialogueLayer.append(this.layer);
    this.box = this.layer.querySelector('.dialogue-box');
    this.portrait = this.layer.querySelector('.dialogue-portrait img');
    this.nameEl = this.layer.querySelector('.dialogue-name');
    this.roleEl = this.layer.querySelector('.dialogue-role');
    this.textEl = this.layer.querySelector('.dialogue-text');
    this.choicesEl = this.layer.querySelector('.dialogue-choices');
    this.nextEl = this.layer.querySelector('.dialogue-next');
    this.box.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      this.advance();
    });
    this.layer.querySelector('.dialogue-close').addEventListener('click', (event) => {
      event.stopPropagation();
      this.requestClose();
    });
    window.addEventListener('keydown', this._key);
    this.app.audio.play('open', 0.5);
    this.setSpeaker(this.lines[0]);
    this.showLine();
  }

  setSpeaker(line) {
    const isYou = line && typeof line === 'object' && line.who === 'you';
    const portraitId = isYou ? 'player' : this.opts.portraitId;
    this.portrait.src = this.app.icons?.portraits?.[portraitId] || '';
    this.nameEl.textContent = isYou ? 'You' : this.opts.name || '';
    this.roleEl.textContent = isYou ? 'the barista' : this.opts.role || this.opts.subtitle || '';
  }

  currentText() {
    const line = this.lines[this.index];
    if (line == null) return '';
    if (typeof line === 'string') return line;
    return line.text || '';
  }

  showLine() {
    const line = this.lines[this.index];
    if (line == null) {
      this.showChoicesOrFinish();
      return;
    }
    this.setSpeaker(line);
    this.choicesEl.innerHTML = '';
    this.nextEl.style.visibility = 'hidden';
    this.typeText(this.currentText());
    this.app.audio.play('page', 0.2);
  }

  typeText(text) {
    clearInterval(this.typingTimer);
    this.fullText = text;
    this.shownText = '';
    this.typing = true;
    this.textEl.textContent = '';
    this.textEl.append(document.createTextNode(''));
    const caret = document.createElement('span');
    caret.className = 'caret';
    this.textEl.append(caret);
    let i = 0;
    this.typingTimer = setInterval(() => {
      if (!this.open) { clearInterval(this.typingTimer); return; }
      i += 1;
      this.shownText = this.fullText.slice(0, i);
      this.textEl.firstChild.nodeValue = this.shownText;
      if (i >= this.fullText.length) {
        clearInterval(this.typingTimer);
        this.typing = false;
        caret.remove();
        this.nextEl.style.visibility = 'visible';
      }
    }, 16);
  }

  finishTyping() {
    clearInterval(this.typingTimer);
    this.typing = false;
    this.textEl.textContent = this.fullText;
    this.nextEl.style.visibility = 'visible';
  }

  advance() {
    if (!this.open) return;
    if (this.typing) {
      this.finishTyping();
      return;
    }
    if (this.choicesEl.children.length) return;
    this.index += 1;
    if (this.index < this.lines.length) this.showLine();
    else this.showChoicesOrFinish();
  }

  showChoicesOrFinish() {
    if (this.epilogue) {
      this.finishAndClose();
      return;
    }
    const choices = this.opts.choices || [];
    this.nextEl.style.visibility = 'hidden';
    if (choices.length) {
      this.textEl.textContent = 'What do you say?';
      this.choicesEl.innerHTML = choices.map((choice, i) => `
        <button class="dialogue-choice" data-choice="${i}">
          <span class="choice-num">${i + 1}</span>${esc(choice.text)}
        </button>`).join('');
      this.choicesEl.querySelectorAll('[data-choice]').forEach((button) => {
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          this.choose(choices[Number(button.dataset.choice)]);
        });
      });
      this._choices = choices;
    } else {
      this.complete(null);
    }
  }

  choose(choice) {
    this.choicesEl.innerHTML = '';
    this._choices = null;
    this.complete(choice);
  }

  complete(choice) {
    if (this.completed) return;
    this.completed = true;
    let result = null;
    try {
      result = this.opts.onComplete?.(choice) || null;
    } catch (err) {
      console.error('[Rush Hour] Dialogue completion failed:', err);
    }
    this.epilogue = true;
    this.pendingRewards = result?.rewards || [];
    const nextLines = [];
    if (result?.lines?.length) nextLines.push(...result.lines);
    this.lines = nextLines;
    this.index = 0;
    if (this.lines.length) {
      this.showLine();
    } else if (this.pendingRewards.length) {
      this.textEl.textContent = this.pendingRewards.join(' · ');
      this.nextEl.style.visibility = 'visible';
      this.epilogue = true;
    } else {
      this.finishAndClose();
    }
  }

  finishAndClose() {
    if (this.pendingRewards.length) {
      this.app.audio.play('success', 0.5);
      this.ui.toast(this.pendingRewards.join(' · '), 'success', 4200);
      this.pendingRewards = [];
    }
    this.close(false);
  }

  requestClose() {
    if (!this.open) return;
    if (!this.completed) {
      // Stepping away still counts as a quiet moment together.
      try { this.opts.onComplete?.(null); } catch (err) { console.warn(err); }
    }
    this.close(false);
  }

  close(silent = false) {
    if (!this.open) return;
    this.open = false;
    clearInterval(this.typingTimer);
    window.removeEventListener('keydown', this._key);
    this.layer?.remove();
    this.layer = null;
    this.choicesEl = null;
    this.ui.markDialogue(false);
    if (!silent) this.app.audio.play('close', 0.4);
  }

  onKey(event) {
    if (!this.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.requestClose();
      return;
    }
    if (event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault();
      this.advance();
      return;
    }
    if (this._choices && /^[1-4]$/.test(event.key)) {
      const choice = this._choices[Number(event.key) - 1];
      if (choice) this.choose(choice);
    }
  }
}
