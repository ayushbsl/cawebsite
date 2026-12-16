const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  mainNav.classList.toggle('is-open', !isOpen);
});

mainNav.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mainNav.classList.remove('is-open');
  }
});

document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('contact-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const status = document.getElementById('form-status');
  const submitButton = form.querySelector('button[type="submit"]');
  const config = window.ASTER_SUPABASE;

  if (!config?.url || !config?.publishableKey) {
    status.textContent = 'The enquiry form is not connected to its database yet. Please try again later.';
    return;
  }

  const formData = new FormData(form);
  const enquiry = {
    name: String(formData.get('name') || '').trim(),
    email: String(formData.get('email') || '').trim(),
    service: String(formData.get('service') || '').trim(),
    message: String(formData.get('message') || '').trim() || null,
  };

  submitButton.disabled = true;
  status.textContent = 'Sending your enquiry…';

  try {
    const response = await fetch(`${config.url.replace(/\/$/, '')}/rest/v1/enquiries`, {
      method: 'POST',
      headers: {
        apikey: config.publishableKey,
        Authorization: `Bearer ${config.publishableKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(enquiry),
    });

    if (!response.ok) throw new Error('The database rejected the enquiry.');

    status.textContent = `Thanks, ${enquiry.name}. Your enquiry has been received.`;
    form.reset();
  } catch {
    status.textContent = 'We couldn’t save your enquiry just now. Please try again or email us directly.';
  } finally {
    submitButton.disabled = false;
  }
});
