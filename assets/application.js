(() => {
  'use strict';

  const form = document.querySelector('#application-form');
  if (!form) return;

  const cv = form.querySelector('#app-cv');
  const error = form.querySelector('#app-file-error');
  const maxBytes = 10_000_000;

  function validateCV() {
    const file = cv.files[0];
    let message = '';
    if (file && !/\.pdf$/i.test(file.name)) {
      message = 'Please upload your CV as a PDF file.';
    } else if (file && file.size === 0) {
      message = 'This file is empty. Please choose your CV again.';
    } else if (file && file.size > maxBytes) {
      message = 'Your CV exceeds 10 MB. Please upload a smaller PDF.';
    }
    cv.setCustomValidity(message);
    error.textContent = message;
    error.hidden = !message;
  }

  cv.addEventListener('change', validateCV);
  form.addEventListener('submit', event => {
    validateCV();
    if (!form.reportValidity()) event.preventDefault();
    // Native multipart submission preserves the attachment and lets the
    // provider handle CAPTCHA, confirmation, and any delivery errors.
  });

  document.querySelector('#open-positions .opportunities-list')
    ?.addEventListener('click', event => {
      const applicationLink = event.target.closest('a');
      if (!applicationLink || applicationLink.getAttribute('href') !== '#application-form') return;
      const title = applicationLink.closest('.opportunity').querySelector('h3').textContent;
      const select = form.querySelector('#app-position');
      const option = [...select.options].find(item => item.value === title);
      if (option) select.value = option.value;
      form.querySelector('#app-name').focus({ preventScroll: true });
    });
})();
