// Wait for the demo scripts to attach their dialog handlers.
function openLinkedDemo() {
  if (location.hash !== '#coba') return;
  const trigger = document.getElementById('coba');
  if (!trigger || document.querySelector('dialog[open]')) return;
  trigger.focus({preventScroll:true});
  trigger.click();
}
window.addEventListener('DOMContentLoaded', openLinkedDemo);
window.addEventListener('hashchange', openLinkedDemo);

/* Product walkthroughs share a single example project. */
const choices = [...document.querySelectorAll('.choices button')];
const pages = [...document.querySelectorAll('.sample-page')];
function selectFeature(index) {
  choices.forEach((choice, i) => {
    choice.setAttribute('aria-pressed', String(i === index));
    pages[i].hidden = i !== index;
  });
}
choices.forEach((choice, i) => choice.addEventListener('click', () => selectFeature(i)));
function followFeatureLink() {
  const index = choices.findIndex(choice => choice.id && '#' + choice.id === location.hash);
  if (index >= 0) selectFeature(index);
}
followFeatureLink();
window.addEventListener('hashchange', followFeatureLink);

const contact = document.querySelector('#contact');
if (contact) {
  const button = contact.querySelector('[type=submit]');
  const status = contact.querySelector('[role=status]');
  const fields = [...contact.querySelectorAll('input:not([hidden]),select,textarea')];
  const show = (state, message) => {
    contact.dataset.state = state;
    status.textContent = message;
  };
  contact.addEventListener('input', () => show('ready', ''));
  contact.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = new FormData(contact);
    if (data.get('_honey')) return;
    for (const field of fields) {
      const value = field.value.trim();
      if (!value) {
        field.focus();
        show('error', 'Lengkapi nama, email, dan pesanmu dulu, ya.');
        return;
      }
      data.set(field.name, value);
    }

    const endpoint = new URL(contact.action);
    endpoint.pathname = '/ajax' + endpoint.pathname;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90000);
    button.disabled = true;
    fields.forEach(field => field.disabled = true);
    const originalLabel = [...button.childNodes];
    button.textContent = 'Mengirim…';
    show('sending', 'Sedang menghubungi FormSubmit.');
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { Accept: 'application/json' },
        body: data, signal: controller.signal, credentials: 'omit',
        referrerPolicy: 'strict-origin-when-cross-origin'
      });
      const result = await response.json();
      if (response.ok && (result.success === true || result.success === 'true') &&
          !/activat|confirm your email/i.test(result.message || '')) {
        contact.reset();
        show('sent', 'Terima kasih! Pesanmu sudah diterima FormSubmit untuk diteruskan ke tim Kreatifan.');
      } else {
        show('error', 'FormSubmit belum menerima pesanmu. Isianmu masih ada, silakan coba lagi nanti.');
      }
    } catch {
      show('error', 'Pengiriman belum bisa dikonfirmasi. Isianmu tetap ada di halaman ini. Periksa koneksi sebelum mencoba lagi.');
    } finally {
      clearTimeout(timer);
      button.disabled = false;
      fields.forEach(field => field.disabled = false);
      button.replaceChildren(...originalLabel);
    }
  });
}

const amountInput = document.querySelector('.simulation input');
if (amountInput) {
  const preview = amountInput.closest('.sample-page');
  const creator = document.body.classList.contains('creator');
  const numbers = new Intl.NumberFormat('id-ID');
  amountInput.addEventListener('input', () => {
    const value = amountInput.valueAsNumber;
    const rupiah = creator ? value * 500000 : value;
    preview.querySelector('strong').textContent = 'Rp' + numbers.format(rupiah);
    if (creator) preview.querySelector('b').textContent = value + '% dari target Rp50 juta';
    amountInput.setAttribute('aria-valuetext', numbers.format(rupiah) + ' rupiah');
  });
}
