document.addEventListener('DOMContentLoaded', () => {
  // Scroll-reveal for below-the-fold workshop cards (never hides above-the-fold hero LCP)
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const cards = document.querySelectorAll('.workshop-card');
    if (cards.length > 0) {
      const revealCard = (card) => {
        card.classList.add('is-revealed');
        card.addEventListener(
          'transitionend',
          () => {
            card.classList.remove('reveal-pending', 'is-revealed');
          },
          { once: true }
        );
      };

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              revealCard(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );

      cards.forEach((card) => {
        card.classList.add('reveal-pending');
        observer.observe(card);
      });
    }
  }

  const form = document.getElementById('contact-form');
  const result = document.getElementById('contact-result');
  const submitBtn = document.getElementById('contact-submit');

  if (!form || !result || !submitBtn) return;

  const nameInput = form.querySelector('#name');
  const phoneInput = form.querySelector('#phone');
  const emailInput = form.querySelector('#email');
  const workshopSelect = form.querySelector('#workshop');
  const fields = [nameInput, phoneInput, emailInput, workshopSelect].filter(Boolean);

  // Use consistent custom Hebrew validation when JS is active (native validation stays as no-JS fallback)
  form.noValidate = true;

  // Workshop card CTAs pre-select the corresponding workshop option in the contact form
  document.querySelectorAll('a[data-workshop]').forEach((link) => {
    link.addEventListener('click', () => {
      const chosen = link.getAttribute('data-workshop');
      if (chosen && workshopSelect) {
        workshopSelect.value = chosen;
        workshopSelect.removeAttribute('aria-invalid');
      }
    });
  });

  const setResult = (message, toneClass) => {
    result.textContent = message;
    result.className = `text-sm text-center min-h-[1.25rem] ${toneClass}`.trim();
  };

  const clearFieldError = (field) => {
    field.removeAttribute('aria-invalid');
    if (result.classList.contains('text-red-700')) {
      setResult('', '');
    }
  };

  fields.forEach((field) => {
    field.addEventListener('input', () => clearFieldError(field));
    field.addEventListener('change', () => clearFieldError(field));
  });

  /** Normalize to local Israeli digits (leading 0). */
  const normalizeIsraeliPhone = (raw) => {
    let digits = String(raw || '').replace(/\D/g, '');
    if (digits.startsWith('972')) {
      digits = digits.slice(3);
      if (!digits.startsWith('0')) digits = '0' + digits;
    }
    return digits;
  };

  /** Mobile 05X… or landline 02/03/04/08/09/07X… */
  const isValidIsraeliPhone = (raw) => {
    const d = normalizeIsraeliPhone(raw);
    if (/^05\d{8}$/.test(d)) return true; // mobile
    if (/^0[2-489]\d{7}$/.test(d)) return true; // 02,03,04,08,09
    if (/^07[2-9]\d{7}$/.test(d)) return true; // 072–079
    return false;
  };

  const isValidEmailFormat = (raw) => {
    const email = String(raw || '').trim();
    if (!email || email.length > 254) return false;
    // Practical format: local@domain.tld (blocks spaces, double dots, trailing dots)
    const re =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!re.test(email)) return false;
    const [local, domain] = email.split('@');
    if (!local || !domain) return false;
    if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
    if (domain.startsWith('-') || domain.endsWith('-') || domain.includes('..')) return false;
    return true;
  };

  const failValidation = (field, message) => {
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    if (field) {
      field.setAttribute('aria-invalid', 'true');
      field.focus();
    }
    setResult(message, 'text-red-700');
    return false;
  };

  const validateContactForm = () => {
    const name = (nameInput?.value || '').trim();
    const phone = (phoneInput?.value || '').trim();
    const email = (emailInput?.value || '').trim();
    const workshop = workshopSelect?.value || '';

    if (name.length < 2) {
      return failValidation(nameInput, 'נא למלא שם מלא.');
    }
    if (!isValidIsraeliPhone(phone)) {
      return failValidation(phoneInput, 'נא להזין מספר טלפון ישראלי תקין (למשל 050-1234567).');
    }
    if (!isValidEmailFormat(email)) {
      return failValidation(emailInput, 'נא להזין כתובת אימייל תקינה (למשל name@example.com).');
    }
    if (!workshop) {
      return failValidation(workshopSelect, 'נא לבחור מסלול (1, 2 או 3).');
    }
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    return true;
  };

  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateContactForm()) return;

    isSubmitting = true;
    form.setAttribute('aria-busy', 'true');
    submitBtn.disabled = true;
    setResult('שולחת…', 'text-on-surface-variant');

    // Explicit payload — avoids honeypot/FormData quirks that can silently block mail
    const payload = {
      access_key: '153f8648-bace-41da-855a-8ae4b031c231',
      subject: 'New lead from Makeup Therapy website',
      from_name: 'Makeup Therapy',
      name: (nameInput.value || '').trim(),
      phone: normalizeIsraeliPhone(phoneInput.value),
      email: (emailInput.value || '').trim().toLowerCase(),
      workshop: workshopSelect.value,
      botcheck: false,
    };

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeoutId = controller ? window.setTimeout(() => controller.abort(), 15000) : null;

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      });

      let data = {};
      try {
        data = await response.json();
      } catch (_) {
        data = {};
      }

      if (response.ok && data.success) {
        setResult('תודה! קיבלנו את הפרטים ונחזור אלייך בוואטסאפ בהקדם.', 'text-primary font-medium');
        form.reset();
        fields.forEach((f) => f.removeAttribute('aria-invalid'));
      } else {
        setResult(data.message || 'משהו השתבש. נסי שוב בעוד רגע.', 'text-red-700');
      }
    } catch (_) {
      setResult('משהו השתבש. נסי שוב בעוד רגע.', 'text-red-700');
    } finally {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      isSubmitting = false;
      form.removeAttribute('aria-busy');
      submitBtn.disabled = false;
    }
  });
});
