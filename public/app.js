const scroller = document.getElementById('scroller');
const messagesEl = document.getElementById('messages');
const form = document.getElementById('form');
const input = document.getElementById('input');
const sendBtn = document.getElementById('sendBtn');
const newChatBtn = document.getElementById('newChat');

const GREETING =
  "Bonjour 👋 Je suis l'assistant du service client. Je peux consulter vos commandes, " +
  "les annuler si elles ne sont pas encore parties, ou vous expliquer la procédure de retour. " +
  "Pour commencer, indiquez-moi votre nom ou votre adresse email.";

const SUGGESTIONS = [
  'Je souhaite annuler une commande',
  'Où en sont mes commandes ?',
  'Comment retourner un colis ?',
];

const HEADSET =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zm16 0a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2zM17 16v1a3 3 0 0 1-3 3h-2"/></svg>';

// Conversation history sent to the backend (text only)
let history = [];
let busy = false;

function scrollToBottom() {
  scroller.scrollTo({ top: scroller.scrollHeight, behavior: 'smooth' });
}

function addRow(kind, content) {
  const row = document.createElement('div');
  row.className = 'row ' + kind;

  if (kind !== 'user') {
    const av = document.createElement('div');
    av.className = 'avatar';
    av.innerHTML = HEADSET;
    row.appendChild(av);
  }

  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  if (typeof content === 'string') bubble.textContent = content;
  else bubble.appendChild(content);
  row.appendChild(bubble);

  messagesEl.appendChild(row);
  scrollToBottom();
  return row;
}

function typingDots() {
  const d = document.createElement('div');
  d.className = 'typing';
  d.innerHTML = '<span></span><span></span><span></span>';
  return d;
}

function showChips() {
  const wrap = document.createElement('div');
  wrap.className = 'chips';
  wrap.id = 'chips';
  SUGGESTIONS.forEach((q) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = q;
    b.addEventListener('click', () => send(q));
    wrap.appendChild(b);
  });
  messagesEl.appendChild(wrap);
}

function removeChips() {
  const c = document.getElementById('chips');
  if (c) c.remove();
}

function resetChat() {
  history = [];
  messagesEl.innerHTML = '';
  addRow('bot', GREETING);
  showChips();
  fetch('/api/reset', { method: 'POST' }).catch(() => {});
  input.focus();
}

function updateSendState() {
  sendBtn.disabled = busy || input.value.trim() === '';
}

function autoGrow() {
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 160) + 'px';
}

async function send(text) {
  if (busy) return;
  text = text.trim();
  if (!text) return;

  removeChips();
  addRow('user', text);
  history.push({ role: 'user', content: text });

  input.value = '';
  autoGrow();
  busy = true;
  updateSendState();

  const typing = addRow('bot', typingDots());

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
    });
    const data = await res.json();
    typing.remove();

    if (!res.ok) {
      addRow('error', data.error || res.statusText);
      history.pop();
    } else {
      const answer = data.text || '(réponse vide)';
      addRow('bot', answer);
      history.push({ role: 'assistant', content: answer });
    }
  } catch (e) {
    typing.remove();
    addRow('error', 'Erreur réseau : ' + e.message);
    history.pop();
  } finally {
    busy = false;
    updateSendState();
    input.focus();
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  send(input.value);
});

// Enter sends, Shift+Enter adds a new line
input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    send(input.value);
  }
});
input.addEventListener('input', () => {
  autoGrow();
  updateSendState();
});

newChatBtn.addEventListener('click', resetChat);

resetChat();
