const menuToggle = document.querySelector('.menu-toggle')
const primaryNav = document.querySelector('#primary-nav')
const navLinks = Array.from(document.querySelectorAll('.home-nav a'))

const setMenuOpen = (open) => {
  if (!menuToggle || !primaryNav) return
  menuToggle.setAttribute('aria-expanded', String(open))
  primaryNav.classList.toggle('is-open', open)
}

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true'
  setMenuOpen(!isOpen)
})

navLinks.forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false))
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenuOpen(false)
  }
})

document.addEventListener('click', (event) => {
  const target = event.target
  if (!(target instanceof Node)) return
  if (!primaryNav?.classList.contains('is-open')) return
  if (!primaryNav.contains(target) && !menuToggle?.contains(target)) {
    setMenuOpen(false)
  }
})

// Highlight active section in navigation
const sections = navLinks
  .map((link) => {
    const id = link.getAttribute('href')
    return id && id.startsWith('#') ? document.querySelector(id) : null
  })
  .filter(Boolean)

if ('IntersectionObserver' in window && sections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const id = `#${entry.target.id}`
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === id)
        })
      })
    },
    { rootMargin: '-35% 0px -55% 0px' },
  )

  sections.forEach((section) => observer.observe(section))
}

// Newsletter form submission
const newsletterForm = document.querySelector('.newsletter-form')
const newsletterMessage = document.querySelector('#newsletter-message')

newsletterForm?.addEventListener('submit', (event) => {
  event.preventDefault()

  const nameInput = newsletterForm.querySelector('input[name="newsletter_name"]')
  const emailInput = newsletterForm.querySelector('input[name="newsletter_email"]')
  const button = newsletterForm.querySelector('button[type="submit"]')

  const name = nameInput?.value.trim() || ''
  const email = emailInput?.value.trim() || ''
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  if (!name) {
    if (newsletterMessage) {
      newsletterMessage.textContent = 'Please enter your name.'
      newsletterMessage.classList.add('is-error')
    }
    nameInput?.focus()
    return
  }

  if (!emailValid) {
    if (newsletterMessage) {
      newsletterMessage.textContent = 'Please enter a valid email address.'
      newsletterMessage.classList.add('is-error')
    }
    emailInput?.focus()
    return
  }

  if (newsletterMessage) {
    newsletterMessage.textContent = `Thanks for subscribing, ${name}!`
    newsletterMessage.classList.remove('is-error')
  }

  if (button) {
    button.textContent = 'Subscribed'
  }

  newsletterForm.reset()
})
