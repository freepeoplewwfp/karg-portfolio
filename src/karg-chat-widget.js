(function(){const lang = "de";

(function() {
  const API_URL = 'https://api.wwfp.global/karg';
  const toggle = document.getElementById('karg-chat-toggle');
  const window_el = document.getElementById('karg-chat-window');
  const closeBtn = document.getElementById('karg-chat-close');
  const messages = document.getElementById('karg-chat-messages');
  const input = document.getElementById('karg-chat-input');
  const sendBtn = document.getElementById('karg-chat-send');
  const quickActions = document.getElementById('karg-chat-quickactions');
  const status = document.getElementById('karg-chat-status');
  const badge = document.getElementById('karg-chat-badge');
  const greeting = document.getElementById('karg-chat-greeting');

  let conversation = [];
  let isTyping = false;
  let messageCount = 0;
  const MAX_MESSAGES = 15;

  const greetings = {
    en: "Hi! I'm Christian's assistant. How can I help with your web project?",
    de: "Hi! Ich bin Christians Assistant. Wie kann ich bei deinem Web-Projekt helfen?",
    fr: "Salut! Je suis l'assistant de Christian. Comment puis-je aider avec votre projet web?",
    es: "¡Hola! Soy el asistente de Christian. ¿Cómo puedo ayudar con tu proyecto web?",
    it: "Ciao! Sono l'assistente di Christian. Come posso aiutarti con il tuo progetto web?",
  };

  greeting.textContent = greetings[lang] || greetings.en;

  // Quick action translations
  if (lang === 'de') {
    const btns = document.querySelectorAll('.karg-chat-quickbtn');
    const map = {
      'What services do you offer?': 'Welche Services bietest du an?',
      'How much does a website cost?': 'Was kostet eine Website?',
      'How long does a project take?': 'Wie lange dauert ein Projekt?',
      'How do I get started?': 'Wie fange ich an?'
    };
    btns.forEach(btn => {
      const q = btn.dataset.question;
      if (map[q]) { btn.dataset.question = map[q]; btn.textContent = map[q].replace(/[?]/g,'').substring(0,12); }
    });
  }

  toggle.addEventListener('click', () => {
    const visible = window_el.style.display !== 'none';
    window_el.style.display = visible ? 'none' : 'flex';
    if (!visible) { badge.style.display = 'none'; input.focus(); }
  });

  closeBtn.addEventListener('click', () => { window_el.style.display = 'none'; });

  async function sendMessage(text) {
    if (!text.trim() || isTyping) return;
    if (messageCount >= MAX_MESSAGES) {
      addBotMessage(lang === 'de'
        ? 'Ich habe mein Limit erreicht. Bitte schreib an chris@karg.design!'
        : 'I\'ve reached my limit. Please email chris@karg.design!');
      return;
    }

    addUserMessage(text);
    conversation.push({ role: 'user', content: text });
    messageCount++;
    if (quickActions) quickActions.style.display = 'none';

    isTyping = true;
    status.textContent = lang === 'de' ? 'Schreibt...' : 'Typing...';
    const typingEl = addTypingIndicator();

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation, lang: lang })
      });
      const data = await res.json();
      typingEl.remove();
      if (data.reply) {
        addBotMessage(data.reply);
        conversation.push({ role: 'assistant', content: data.reply });
      } else {
        addBotMessage(lang === 'de'
          ? 'Entschuldigung, da ging was schief. Schreib an chris@karg.design!'
          : 'Sorry, something went wrong. Email chris@karg.design!');
      }
    } catch (err) {
      typingEl.remove();
      addBotMessage(lang === 'de'
        ? 'Ich kann gerade nicht antworten. Schreib an chris@karg.design!'
        : 'I can\'t respond right now. Email chris@karg.design!');
    }
    isTyping = false;
    status.textContent = 'Online';
    messages.scrollTop = messages.scrollHeight;
  }

  function addUserMessage(text) {
    const el = document.createElement('div');
    el.className = 'karg-chat-bubble karg-chat-bubble--user';
    el.innerHTML = '<div class="karg-chat-bubble-text">' + escapeHtml(text) + '</div>';
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }

  function addBotMessage(text) {
    const el = document.createElement('div');
    el.className = 'karg-chat-bubble karg-chat-bubble--bot';
    el.innerHTML = '<div class="karg-chat-bubble-text">' + escapeHtml(text) + '</div>';
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }

  function addTypingIndicator() {
    const el = document.createElement('div');
    el.className = 'karg-chat-bubble karg-chat-bubble--bot karg-chat-typing';
    el.innerHTML = '<div class="karg-chat-typing-dots"><span></span><span></span><span></span></div>';
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  sendBtn.addEventListener('click', () => { sendMessage(input.value); input.value = ''; });
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') { sendMessage(input.value); input.value = ''; }
  });
  document.querySelectorAll('.karg-chat-quickbtn').forEach(btn => {
    btn.addEventListener('click', () => sendMessage(btn.dataset.question));
  });
})();
})();