// Mobile menu
const burger = document.querySelector('.burger');
const menu = document.getElementById('menu');
if (burger && menu) {
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.classList.toggle('open', open);
  });
}

// Header turns white once the page is scrolled
const siteHeader = document.querySelector('.site-header');
const onScroll = () => siteHeader.classList.toggle('scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Lead forms -> Web3Forms (https://web3forms.com)
const WEB3FORMS_KEY = '06e3d854-861d-4c8f-8d50-f79ee604da7f';

function wireForms(root) {
  root.querySelectorAll('form[data-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.botcheck.checked) return;
      const status = form.querySelector('.form-status');
      const btn = form.querySelector('button[type=submit]');
      const phone = [form.prefix.value, form.phone.value].filter(Boolean).join('-');
      const fd = new FormData();
      fd.append('access_key', WEB3FORMS_KEY);
      fd.append('subject', 'פנייה חדשה מאתר תירם – ' + form.name.value);
      fd.append('from_name', 'אתר תירם מידע וחקירות');
      fd.append('name', form.name.value);
      fd.append('phone', phone);
      fd.append('when', form.when.value || '—');
      fd.append('page', document.title);
      btn.disabled = true;
      status.className = 'form-status';
      status.textContent = 'שולח...';
      try {
        const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd });
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        form.reset();
        status.classList.add('ok');
        status.textContent = 'הפרטים נשלחו בהצלחה! נחזור אליך בדיסקרטיות.';
      } catch (err) {
        status.classList.add('err');
        status.textContent = 'אירעה שגיאה בשליחה. אפשר להתקשר אלינו: 050-3828808';
      } finally {
        btn.disabled = false;
      }
    });
  });
}
wireForms(document);

// Lawyers area: the content is AES-GCM encrypted; the password derives the key (PBKDF2).
const loginForm = document.getElementById('login-form');
if (loginForm) {
  const pw = document.getElementById('pw');
  const err = loginForm.querySelector('.login-err');
  document.getElementById('showpw').addEventListener('change', (e) => {
    pw.type = e.target.checked ? 'text' : 'password';
  });
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const vault = JSON.parse(document.getElementById('vault').textContent);

  async function unlock(password) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64(vault.s), iterations: vault.n, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(vault.i) }, key, b64(vault.c));
    return new TextDecoder().decode(plain);
  }

  function show(htmlText) {
    const secret = document.getElementById('secret');
    secret.innerHTML = htmlText;
    secret.hidden = false;
    document.getElementById('login').remove();
    document.body.classList.remove('locked');
    wireForms(secret);
    window.scrollTo(0, 0);
  }

  const saved = (() => { try { return sessionStorage.getItem('tiram-pw'); } catch { return null; } })();
  if (saved) unlock(saved).then(show).catch(() => {});

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!window.crypto || !crypto.subtle) {
      err.textContent = 'יש לפתוח את העמוד בכתובת https';
      return;
    }
    err.textContent = '';
    try {
      const htmlText = await unlock(pw.value);
      try { sessionStorage.setItem('tiram-pw', pw.value); } catch {}
      show(htmlText);
    } catch {
      err.textContent = 'סיסמה שגויה';
    }
  });
}
