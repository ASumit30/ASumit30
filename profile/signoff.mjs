import { weave } from './motifs.mjs'

// Each contact has a different offset, so the highlight moves across the row.
export function contact({index, key, icon, txt, arrow, blue, q}) {
  const delay = index * 1.5 - 6
  return `<style>
    @keyframes lift{0%,24%,100%{transform:none}9%{transform:translateY(-4px)}16%{transform:translateY(1px)}}
    @keyframes launch{0%,24%,100%{transform:none}10%{transform:translate(6px,-6px)}}
    @keyframes streak{0%{opacity:0;transform:translateX(0)}4%{opacity:1}19%{opacity:1}24%,100%{opacity:0;transform:translateX(196px)}}
    @media(prefers-reduced-motion:no-preference){
      .symbol{animation:lift 6s ease-in-out ${delay}s infinite}
      .send{animation:launch 6s ease-in-out ${delay}s infinite}
      .trail{animation:streak 6s ease-in-out ${delay}s infinite}
    }</style>
    <g class="symbol">${icon(key, 25, 28, 34)}</g>
    ${txt(78, 53, key, 24)}
    <g class="send">${arrow(250, 35)}</g>
    <rect x="25" y="76" width="244" height="3" rx="1.5" fill="${q[0]}"/>
    <g class="trail" opacity="0" fill="${blue}">
      <path d="M25 76h4v3h-4zM33 76h8v3h-8zM45 76h28v3H45z"/>
    </g>`
}

// The progress squares fill from left to right, then the checkmark lands
// and a band of light crosses the woven diamonds below the command.
export function footer({txt, box, blue, q, ink}) {
  const progress = Array.from({length:30}, (_, i) => {
    const x = 365 + 20 * i
    return box(x, 42, 16, 16, q[0]) +
      box(x, 42, 16, 16, q[2 + Math.floor(i / 10)], 3,
        `class="block" style="animation-delay:${-5 + i * .072}s"`)
  }).join('')
  const diamonds = Array.from({length:19}, (_, i) =>
    `<path class="thread" opacity="0" style="animation-delay:${-2.1 + i * .095}s"
      transform="translate(${32 + i*64} 84)" d="M32 2L52 22L32 42L12 22Z" fill="none" stroke="${ink}" stroke-width="2.5"/>`
  ).join('')
  return `<style>
    @keyframes fillBlock{0%,6%{opacity:0;transform:scaleY(.2)}9%{opacity:1;transform:scaleY(1.35)}12%,69%{opacity:1;transform:scaleY(1)}75%,100%{opacity:0;transform:scaleY(.2)}}
    @keyframes confirm{0%,33%{opacity:0;stroke-dashoffset:36}39%,70%{opacity:1;stroke-dashoffset:0}76%,100%{opacity:0;stroke-dashoffset:0}}
    @keyframes cursor{0%,48%{opacity:1}49%,100%{opacity:.12}}
    @keyframes silk{0%,13%,100%{opacity:0}5%{opacity:.85}}
    @media(prefers-reduced-motion:no-preference){
      .block{transform-box:fill-box;transform-origin:center;animation:fillBlock 8s ease-in-out infinite}
      .complete{animation:confirm 8s ease-out -5s infinite}
      .cursor{animation:cursor 1.15s step-end infinite}
      .thread{animation:silk 8s ease-out infinite}
    }</style>
    ${txt(33,58,'$ git push origin main',22)}
    ${box(330,39,10,23,blue,1,'class="cursor"')}
    ${progress}
    <path class="complete" d="M974 51l7 7 14-17" stroke="${blue}" stroke-width="4" stroke-dasharray="36" fill="none"/>
    ${txt(1245,58,'Everything up-to-date',19,blue,'end')}
    <g transform="translate(32 84)">${weave(q,304)}</g>
    ${diamonds}`
}
