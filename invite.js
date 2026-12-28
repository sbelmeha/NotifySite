const inviteEndpoint = 'https://script.google.com/macros/s/AKfycbzXFXUN_o8My2ki3QC9_oFkgjdvaNHz9Ry9covmrJxCsU9kxtz6VmPB_c4P5V7Gu3L4Hg/exec'
const invite = document.getElementById('invite')
const inviteStatus = document.getElementById('invite-status')
const submitInvite = invite.querySelector('button')
const address = invite.elements.email

invite.addEventListener('submit', async event => {
  event.preventDefault()
  if (submitInvite.disabled) return

  inviteStatus.classList.remove('error')
  const email = address.value.trim()
  if (!/^[a-z0-9_][a-z0-9._%+'-]*@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) {
    inviteStatus.textContent = 'Please check your email address.'
    inviteStatus.classList.add('error')
    address.focus()
    return
  }

  submitInvite.disabled = true
  address.readOnly = true
  inviteStatus.textContent = 'Sending your request…'
  try {
    const response = await fetch(inviteEndpoint, {
      method: 'POST',
      body: new URLSearchParams(new FormData(invite)),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(20000)
    })
    if (!response.ok || (await response.json()).ok !== true) throw new Error()
    submitInvite.textContent = 'Invite requested'
    inviteStatus.textContent = 'You’re on the list. Watch your inbox for a TestFlight invite.'
  } catch {
    inviteStatus.textContent = 'We couldn’t confirm your request. Please try again.'
    inviteStatus.classList.add('error')
    address.readOnly = false
    submitInvite.disabled = false
  }
})
submitInvite.disabled = false
