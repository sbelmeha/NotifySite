const get = id => document.getElementById(id)
// One simulated budget, shown in the order the events happen.
const journey = [
  {icon:'📤', title:'Sharing attempted', name:'sharing_attempted', action:'Try sharing', story:'Someone taps Share on a budget. Sharing requires Pro.'},
  {icon:'⭐', title:'Upgraded to Pro', name:'pro_upgraded', action:'Upgrade to Pro', story:'They upgrade to Pro to share the budget.'},
  {icon:'✉️', title:'Budget shared', name:'budget_shared', action:'Send invite', story:'They invite someone to join the budget.'},
  {icon:'👋', title:'Member joined', name:'budget_joined', action:'Join budget', story:'The invitee accepts and joins the budget.'}
]
const created = {icon:'📒', title:'Budget created'}
function row({icon,title}, time) {
  return `<div class="row"><i>${icon}</i><div><small>${time}</small><b>${title}</b>Orbit · Budget #42</div></div>`
}
function notify({title}) {
  get('alert').innerHTML = `<img src="icon.png" alt=""><div><small>now</small><b>${title}</b>Orbit · Budget #42</div>`
}
function renderInbox(step) {
  const events = [created, ...journey.slice(0, step)].reverse()
  get('events').innerHTML = events.map((event,i) => row(event, ['now','1m','2m','3m','5m'][i])).join('')
  notify(events[0])
}
renderInbox(journey.length)
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const compact = matchMedia('(max-width: 759px)')
const notices = document.querySelectorAll('.notice')

function stopBanners() {
  notices.forEach(banner => banner.getAnimations().forEach(animation => animation.cancel()))
}

function showBanner(banner, delay = 0) {
  if (reduceMotion.matches) return
  const arrival = compact.matches ? .24 : 1
  const frames = [
    {opacity: 0, translate: '0 -44px', scale: .92, offset: 0, easing: 'ease-out'},
    {opacity: 1, translate: '0 4px', scale: 1.025, offset: arrival * .6, easing: 'ease-in-out'},
    {opacity: 1, translate: '0 0px', scale: 1, offset: arrival}
  ]
  // On small screens the banners share a spot over the phone, then clear the inbox.
  if (compact.matches) {
    frames.push(
      {opacity: 1, translate: '0 0px', scale: 1, offset: .85},
      {opacity: 0, translate: '0 -26px', scale: .97, offset: 1}
    )
  }
  banner.animate(frames, {
    delay, duration: compact.matches ? 2100 : 520, fill: 'backwards'
  })
}

notices.forEach((banner, index) => showBanner(banner, 450 + index * (compact.matches ? 2150 : 950)))
compact.addEventListener('change', stopBanners)
reduceMotion.addEventListener('change', stopBanners)

const counts = [49, 52, 44, 62, 74, 69, 53, 60, 81, 79, 97, 86, 110, 119, 128]
const bars = counts.map(() => document.createElement('i'))
get('bars').append(...bars)

function renderActivity() {
  const current = counts.at(-1)
  get('active-count').value = current
  get('spike-count').textContent = current
  if (get('live').hidden) get('switch').textContent = 'Live · ' + current
  bars.forEach((bar, i) => {
    bar.style.height = counts[i] / 160 * 100 + '%'
  })
}

// Compress one simulated minute into three seconds so the whole trend moves.
function advanceActivity() {
  const current = counts.at(-1)
  const step = 4 + Math.floor(Math.random() * 12)
  const rising = current < 85 || (current <= 145 && Math.random() < .5)
  counts.shift()
  counts.push(current + (rising ? step : -step))
  renderActivity()
}

let activityTimer
function syncActivityTimer() {
  clearInterval(activityTimer)
  if (!document.hidden) activityTimer = setInterval(advanceActivity, 3000)
}
document.addEventListener('visibilitychange', syncActivityTimer)
syncActivityTimer()

function showLive(active) {
  get('live').hidden = !active
  get('inbox').hidden = active
  get('switch').setAttribute('aria-expanded', active)
  renderActivity()
  if (active) get('switch').textContent = 'Activity'
  get('screen-title').textContent = active ? 'Live' : 'Activity'
  if (!active) return
  get('live-hint').hidden = true
  stopBanners()
  if (!reduceMotion.matches) {
    bars.forEach((bar, index) => {
      bar.animate([{transform:'scaleY(0)'}, {transform:'scaleY(1)'}],
        {delay:index * 24, duration:320, easing:'ease-out', fill:'backwards'})
    })
  }
}
showLive(false)
get('switch').onclick = () => showLive(get('live').hidden)
get('spike').onclick = () => showLive(true)
function updateSpikeAccess() {
  get('spike').inert = compact.matches
}
updateSpikeAccess()
compact.addEventListener('change', updateSpikeAccess)

let step = 0
function showStep() {
  const next = journey[step]
  get('story').textContent = next ? next.story : 'Two people now share the same budget.'
  get('snippet').textContent = next
    ? `try await Notify.send("${next.name}")`
    : '2 members · 1 shared budget'
  get('send').textContent = next ? next.action : 'Replay demo'
}
function demo(active) {
  stopBanners()
  showLive(false)
  get('pitch').hidden = active
  get('demo').hidden = !active
  step = 0
  showStep()
  renderInbox(active ? 0 : journey.length)
  get(active ? 'send' : 'try').focus({preventScroll:true})
  get('top').scrollIntoView()
}
get('try').onclick = () => demo(true)
get('close').onclick = () => demo(false)
get('send').onclick = () => {
  if (step === journey.length) return demo(true)
  showLive(false)
  renderInbox(++step)
  showStep()
  if (!reduceMotion.matches) {
    get('events').firstElementChild.animate([{opacity:0,translate:'0 -18px'},{opacity:1,translate:'0 0'}], {duration:400})
    stopBanners()
    showBanner(get('alert'))
  }
}
get('copy').onclick = async function () {
  try {
    await navigator.clipboard.writeText(get('swift').textContent)
    this.textContent = 'Copied'
  } catch {
    window.getSelection().selectAllChildren(get('swift'))
    this.textContent = 'Selected'
  }
  setTimeout(() => this.textContent = 'Copy', 2000)
}
