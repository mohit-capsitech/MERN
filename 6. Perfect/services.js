const services = [
  { id: 'dry-cleaning', name: 'Dry Cleaning', price: 200, icon: 'shirt', selected: true },
  { id: 'wash-fold', name: 'Wash & Fold', price: 100, icon: 'basket', selected: false },
  { id: 'ironing', name: 'Ironing', price: 30, icon: 'iron', selected: true },
  { id: 'stain-removal', name: 'Stain Removal', price: 500, icon: 'stain', selected: false },
  { id: 'leather-suede', name: 'Leather & Suede Cleaning', price: 999, icon: 'leather', selected: true },
  { id: 'wedding-dress', name: 'Wedding Dress Cleaning', price: 2800, icon: 'dress', selected: false },
]

const serviceIcons = {
  shirt: `<svg viewBox="0 0 24 24" fill="none"><path d="M8 4L5 6.5L3 10.5L6.5 12V20H17.5V12L21 10.5L19 6.5L16 4C15.2 5.3 13.7 6 12 6C10.3 6 8.8 5.3 8 4Z" stroke="#e45775" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  basket: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 10H20L18.4 19H5.6L4 10Z" stroke="#9b4d96" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 10L10.5 5M16 10L13.5 5" stroke="#9b4d96" stroke-width="1.8" stroke-linecap="round"/><path d="M9 14V16M12 14V16M15 14V16" stroke="#9b4d96" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  iron: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 17H20L18.5 11H10.5C6.8 11 4.5 13.4 4 17Z" stroke="#d49b1a" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 11V8.5C9 7.67 9.67 7 10.5 7H16.5" stroke="#d49b1a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  stain: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5C12 3.5 6.5 9.8 6.5 14A5.5 5.5 0 0 0 17.5 14C17.5 9.8 12 3.5 12 3.5Z" stroke="#c7306c" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 14.5C10 15.8 11 16.8 12.3 16.8" stroke="#c7306c" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  leather: `<svg viewBox="0 0 24 24" fill="none"><path d="M7 4L4 7.5V19H20V7.5L17 4L14.5 6.5H9.5L7 4Z" stroke="#955329" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 6.5V19" stroke="#955329" stroke-width="1.6"/></svg>`,
  dress: `<svg viewBox="0 0 24 24" fill="none"><path d="M9 4L10.5 9L7 20H17L13.5 9L15 4" stroke="#5a6570" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 9H14.5" stroke="#5a6570" stroke-width="1.6"/></svg>`,
}

const serviceList = document.querySelector('#service-list')
const cartItems = document.querySelector('#cart-items')
const totalAmount = document.querySelector('#total-amount')
const clearCartBtn = document.querySelector('#clear-cart-btn')
const bookingForm = document.querySelector('#booking-form')
const bookingMessage = document.querySelector('#booking-message')

const emailJsConfig = {
  serviceId: 'YOUR_EMAILJS_SERVICE_ID',
  templateId: 'YOUR_EMAILJS_TEMPLATE_ID',
  publicKey: 'YOUR_EMAILJS_PUBLIC_KEY',
}

let emailJsInitialized = false

const hasValidEmailJsConfig = () =>
  Object.values(emailJsConfig).every((value) => {
    const trimmed = String(value || '').trim()
    return Boolean(trimmed) && !trimmed.startsWith('YOUR_')
  })

const ensureEmailJsReady = () => {
  if (!hasValidEmailJsConfig()) {
    throw new Error(
      'EmailJS is not configured. Set serviceId, templateId, and publicKey in services.js.',
    )
  }

  if (typeof emailjs === 'undefined' || typeof emailjs.send !== 'function') {
    throw new Error('EmailJS SDK failed to load. Check your network connection and try again.')
  }

  if (!emailJsInitialized && typeof emailjs.init === 'function') {
    emailjs.init({ publicKey: emailJsConfig.publicKey })
    emailJsInitialized = true
  }
}

const formatPrice = (price) => `₹${price.toFixed(2)}`

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const renderServices = () => {
  if (!serviceList) return
  serviceList.innerHTML = services
    .map(
      (service, index) => `
    <div class="service-row">
      <div class="service-name">
        <span class="service-symbol" aria-hidden="true">${serviceIcons[service.icon] || ''}</span>
        <strong>${escapeHtml(service.name)}</strong>
        <span class="bullet" aria-hidden="true">•</span>
        <b>${formatPrice(service.price)}</b>
      </div>
      <button
        class="service-action ${service.selected ? 'remove' : ''}"
        type="button"
        aria-pressed="${service.selected}"
        data-service-index="${index}">
        ${service.selected ? 'Remove Item' : 'Add Item'}
        <span aria-hidden="true">${service.selected ? '−' : '+'}</span>
      </button>
    </div>
  `,
    )
    .join('')
}

const renderCart = () => {
  const selectedEntries = services
    .map((service, index) => ({ ...service, index }))
    .filter((service) => service.selected)
  const total = selectedEntries.reduce((sum, service) => sum + service.price, 0)

  if (cartItems) {
    cartItems.innerHTML = selectedEntries.length
      ? selectedEntries
          .map(
            (service, rowIndex) => `
          <tr>
            <td>${rowIndex + 1}</td>
            <td>${escapeHtml(service.name)}</td>
            <td>${formatPrice(service.price)}</td>
            <td class="col-action">
              <button
                class="cart-remove-btn"
                type="button"
                aria-label="Remove ${escapeHtml(service.name)}"
                data-remove-index="${service.index}">&times;</button>
            </td>
          </tr>`,
          )
          .join('')
      : '<tr class="empty-cart"><td colspan="4">No services selected yet.</td></tr>'
  }

  if (totalAmount) {
    totalAmount.textContent = formatPrice(total)
  }

  if (clearCartBtn) {
    clearCartBtn.disabled = selectedEntries.length === 0
  }
}

const toggleService = (index) => {
  if (!Number.isInteger(index) || !services[index]) return
  services[index].selected = !services[index].selected
  renderServices()
  renderCart()
  if (bookingMessage && bookingMessage.classList.contains('is-error')) {
    bookingMessage.textContent = ''
    bookingMessage.classList.remove('is-error')
  }
}

serviceList?.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest('[data-service-index]')
  if (!button) return
  const index = Number(button.getAttribute('data-service-index'))
  toggleService(index)
})

cartItems?.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  const button = target.closest('[data-remove-index]')
  if (!button) return
  const index = Number(button.getAttribute('data-remove-index'))
  if (services[index]?.selected) {
    toggleService(index)
  }
})

clearCartBtn?.addEventListener('click', () => {
  services.forEach((service) => {
    service.selected = false
  })
  renderServices()
  renderCart()
})

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const isValidPhone = (phone) => phone.replace(/\D/g, '').length >= 7

const showBookingStatus = (message, isError = false) => {
  if (!bookingMessage) return
  bookingMessage.textContent = message
  bookingMessage.classList.toggle('is-error', isError)
}

bookingForm?.addEventListener('submit', async (event) => {
  event.preventDefault()

  const selectedServices = services.filter((service) => service.selected)
  if (!selectedServices.length) {
    showBookingStatus('Please select at least one service before booking.', true)
    return
  }

  const formData = new FormData(bookingForm)
  const userName = String(formData.get('user_name') || '').trim()
  const userEmail = String(formData.get('user_email') || '').trim()
  const userPhone = String(formData.get('user_phone') || '').trim()

  if (!userName) {
    showBookingStatus('Please enter your full name.', true)
    bookingForm.querySelector('input[name="user_name"]')?.focus()
    return
  }

  if (!isValidEmail(userEmail)) {
    showBookingStatus('Please enter a valid email address.', true)
    bookingForm.querySelector('input[name="user_email"]')?.focus()
    return
  }

  if (!isValidPhone(userPhone)) {
    showBookingStatus('Please enter a valid phone number (at least 7 digits).', true)
    bookingForm.querySelector('input[name="user_phone"]')?.focus()
    return
  }

  const submitButton = bookingForm.querySelector('button[type="submit"]')
  const selectedItems = selectedServices
    .map((service, index) => `${index + 1}. ${service.name} - ${formatPrice(service.price)}`)
    .join('\n')
  const total = selectedServices.reduce((sum, service) => sum + service.price, 0)
  const bookingRef = `FF-${Math.floor(1000 + Math.random() * 9000)}`
  const bookingDate = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  showBookingStatus('Sending your booking confirmation email...', false)
  if (submitButton) submitButton.disabled = true

  try {
    ensureEmailJsReady()

    await emailjs.send(
      emailJsConfig.serviceId,
      emailJsConfig.templateId,
      {
        booking_ref: bookingRef,
        booking_date: bookingDate,
        to_name: userName,
        to_email: userEmail,
        reply_to: userEmail,
        user_name: userName,
        user_email: userEmail,
        user_phone: userPhone,
        services: selectedItems,
        item_count: selectedServices.length,
        total_amount: formatPrice(total),
      },
      { publicKey: emailJsConfig.publicKey },
    )

    bookingForm.reset()
    showBookingStatus(
      `Thank you, ${userName}! Booking ${bookingRef} (${selectedServices.length} item${selectedServices.length > 1 ? 's' : ''}, ${formatPrice(total)}) is confirmed. Confirmation email sent to ${userEmail}.`,
      false,
    )
  } catch (error) {
    console.error('EmailJS booking request failed:', error)
    const isConfigOrSdkError =
      !hasValidEmailJsConfig() || typeof emailjs === 'undefined' || typeof emailjs.send !== 'function'
    const fallbackMessage = 'Could not send your booking confirmation email. Please try again.'
    showBookingStatus(
      isConfigOrSdkError && error instanceof Error ? error.message : fallbackMessage,
      true,
    )
  } finally {
    if (submitButton) submitButton.disabled = false
  }
})

renderServices()
renderCart()
