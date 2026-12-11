// Click-to-play videos (sections/video-banner.liquid).
//
// [data-video-poster] holds a poster <button> and a <template> with the player: a Shopify video (<video autoplay>)
// or a YouTube / Vimeo <iframe> with autoplay in its URL. The player is only added on the first click, so the page
// loads no video and no third-party script until the shopper asks for it. Starting one video stops the others.

function stopOthers(except) {
  document.querySelectorAll('[data-video-poster][data-playing]').forEach((box) => {
    if (box === except) return;
    const player = box.querySelector('video, iframe');
    if (!player) return;
    if (player.tagName === 'VIDEO') {
      player.pause();
    } else if (/youtube/.test(player.src)) {
      player.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }), '*');
    } else if (/vimeo/.test(player.src)) {
      player.contentWindow.postMessage(JSON.stringify({ method: 'pause' }), '*');
    }
  });
}

function play(box) {
  stopOthers(box);
  box.setAttribute('data-playing', '');
  let player = box.querySelector('video, iframe');
  if (!player) {
    const template = box.querySelector('template');
    if (!template) return;
    player = template.content.querySelector('video, iframe');
    if (!player) return;
    player = box.appendChild(player.cloneNode(true));
  }
  player.focus();
  // Safari does not always honour the autoplay attribute of a video added after load
  if (player.tagName === 'VIDEO') player.play().catch(() => {});
}

function init() {
  document.querySelectorAll('[data-video-poster]:not([data-video-bound])').forEach((box) => {
    box.setAttribute('data-video-bound', '');
    const poster = box.querySelector('[data-video-poster-button]');
    if (poster) poster.addEventListener('click', () => play(box));
  });
}

export default { init };
