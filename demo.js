const get = id => document.getElementById(id)
const samples = [
  ['💸', 'New purchase', 'Orbit', 'Pro Monthly · $4.99', 'purchase", value: 4.99, unit: "USD'],
  ['👋', 'New signup', 'Bloom', 'Account created', 'signup'],
  ['🚀', 'Trial started', 'Flow', '7-day free trial', 'trial_started'],
  ['⭐', 'Review received', 'Orbit', '5 stars', 'review'],
  ['🎉', 'Onboarding completed', 'Bloom', 'Welcome tour', 'onboarding']
]
function row([icon,title,app,detail], time) {
  return `<div class="row"><i>${icon}</i><div><small>${time}</small><b>${title}</b>${app} · ${detail}</div></div>`
}
function notify([,title,app,detail]) {
  get('alert').innerHTML = `<img src="icon.png" alt=""><div><small>now</small><b>${title}</b>${app} · ${detail}</div>`
}
function reset() {
  get('events').innerHTML = samples.map((event,i) => row(event, ['now','3m','8m','12m','17m'][i])).join('')
  notify(samples[0])
}
reset()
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

let selected
function select(index) {
  selected = samples[index]
  get('snippet').textContent = `Notify.send("${selected[4]}")`
  Array.from(get('choices').children).forEach((button,i) => button.setAttribute('aria-pressed', i === index))
}
samples.slice(0,3).forEach((event,i) => {
  const button = document.createElement('button')
  button.textContent = ['Purchase','Signup','Trial'][i]
  button.onclick = () => select(i)
  get('choices').append(button)
})
select(1)
function demo(active) {
  stopBanners()
  showLive(false)
  get('pitch').hidden = active
  get('demo').hidden = !active
  if (!active) reset()
  get(active ? 'choices' : 'pitch').querySelector('button').focus({preventScroll:true})
  get('top').scrollIntoView()
}
get('try').onclick = () => demo(true)
get('close').onclick = () => demo(false)
get('send').onclick = () => {
  showLive(false)
  const list = get('events')
  list.insertAdjacentHTML('afterbegin', row(selected, 'now'))
  list.lastElementChild.remove()
  notify(selected)
  if (!reduceMotion.matches) {
    list.firstElementChild.animate([{opacity:0,translate:'0 -18px'},{opacity:1,translate:'0 0'}], {duration:400})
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
