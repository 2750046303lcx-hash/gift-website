(() => {
  // Publish only business contacts that have been explicitly approved for this site.
  const contact = {
    email: '',
    whatsapp: '',
    instagram: '',
  };

  const container = document.getElementById('contact-methods');
  if (!container) return;

  const email = contact.email.trim();
  const whatsapp = contact.whatsapp.trim().replace(/[\s()-]/g, '');
  const instagram = contact.instagram.trim();
  const links = [
    [/^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(email) ? `mailto:${email}` : '', 'Email'],
    [/^\+?[1-9]\d{7,14}$/.test(whatsapp) ? `https://wa.me/${whatsapp.replace(/^\+/, '')}` : '', 'WhatsApp'],
    [/^https:\/\/(?:www\.)?instagram\.com\/[\w.]{1,30}\/?$/i.test(instagram) ? instagram : '', 'Instagram'],
  ];

  const actions = document.createDocumentFragment();
  for (const [href, label] of links) {
    if (!href) continue;
    const link = document.createElement('a');
    link.href = href;
    link.className = 'pill';
    link.textContent = label;
    actions.append(link);
  }
  if (actions.childElementCount) {
    container.classList.add('contact-links');
    container.replaceChildren(actions);
  }
})();
