/**
 * Merci demo — derived product images built by scripts/demo/merci-image-tool.js
 * (user 2026-11-18: cut-outs only; colours without a real photo may be recoloured cut-outs).
 *
 * Each entry: { key, src, ops } → demos/merci/images/derived/<key>.png
 *   src  CDN url of a merci-demo product photo, or a path relative to the project root
 *   ops  [{ type: 'cutout', tolerance, soft, shadow }]           remove a plain studio backdrop
 *        [{ type: 'recolor', to, fromHue, range, minSat, contrast }] move the garment hue to `to`
 *                                                                  (fromHue omitted = neutral garment)
 * Every file here is a derivative of a photo already listed in design/IMAGE-CREDITS.md.
 */
const CDN = 'https://cdn.shopify.com/s/files/1/0083/1658/4007/products/';
const LOCAL = 'demos/merci/images/';

const cut = (key, file, opts = {}) => ({ key, src: LOCAL + file, ops: [{ type: 'cutout', ...opts }] });

const entries = [
  // studio-grey packshots → cut-outs
  cut('scarf-leopard', 'p-scrunchie.jpg'),
  cut('sneaker-knit-blush', 'p-sneaker-pink.jpg'),
  cut('cardigan-blush', 'p-cardigan-pink.jpg', { tolerance: 8, soft: 22 }),
  cut('backpack-black', 'p-backpack.jpg'),
  cut('crossbody-straw', 'p-bucket-cobalt.jpg', { tolerance: 10, soft: 26 }), // file name is wrong: it is a straw crossbody bag
  // homepage video banner panel (sections/mc-video-banner): product cut-outs already transparent → trim + resize only
  { key: 'banner-dress', src: CDN + '8.png', ops: [] },
  { key: 'banner-hat', src: CDN + '17_e3da8542-535b-4b7e-b15e-c4659a3b9d3b.png', ops: [] },
  // Pexels photos (free licence, demo store only — design/IMAGE-CREDITS.md), user 2026-12-02 "collection đầy đặn hơn"
  cut('px-jacket-denim-chore', 'px/16428589.jpg', { step: 3, maxd: 45, keep: 0.6 }),
  cut('px-jacket-leather-black', 'px/6044143.jpg', { keep: 0.15 }),
  cut('px-knit-stripe-navy', 'px/45982.jpg', { step: 4, maxd: 60, keep: 0.15 }),
  cut('px-jeans-float', 'px/7764613.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  cut('px-shorts-denim', 'px/4554337.jpg', { keep: 0.15 }),
  cut('px-skirt-ruffle-black', 'px/6044015.jpg', { keep: 0.15 }),
  cut('px-bag-bowling-rose', 'px/22434757.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  cut('px-bag-dome-red', 'px/22434764.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  cut('px-bag-box-taupe', 'px/22434782.jpg', { step: 2, maxd: 30, keep: 0.15 }),
  cut('px-bag-hobo-black', 'px/26736140.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  cut('px-bag-embroidered', 'px/26610519.jpg', { keep: 0.15 }),
  cut('px-sun-round-chain', 'px/10220086.jpg', { keep: 0.15 }),
  // front view (try-on), was 25389285 (3/4 view). Cut out by hand from px/31305965.jpg (colour threshold: the flood
  // fill leaves the backdrop seen between the folded temples) → px/31305965-cut.png, trimmed/resized only here
  { key: 'px-sun-rect-black', src: LOCAL + 'px/31305965-cut.png', ops: [] },
  cut('px-sun-cat-blue', 'px/38321611.jpg', { keep: 0.15 }), // brand text on the right lens painted out 2026-12-03
  cut('px-sun-round-plum', 'px/40474279.jpg', { keep: 0.15 }),
  cut('px-heels-mesh-black', 'px/10827097.jpg', { keep: 0.15 }),
  cut('px-flipflop-green', 'px/19837530.jpg', { keep: 0.15 }),
  cut('px-slingback-tan', 'px/36581188.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  cut('px-sandal-black', 'px/26965812.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  cut('px-boot-buckle-black', 'px/26851201.jpg', { keep: 0.15 }),
  cut('px-lipstick-red', 'px/15545362.jpg', { keep: 0.15 }),
  cut('px-perfume-rose', 'px/32645088.jpg', { step: 6, maxd: 110, keep: 0.15 }),
  // 2026-12-10 (user: some Pexels cut-outs looked bad) — cleaner studio shots for 4 new products
  cut('px-pump-slingback-black', 'px/39457488.jpg', { keep: 0.15 }),
  cut('px-wedge-rainbow', 'px/36076377.jpg', { keep: 0.15 }),
  cut('px-sun-cat-rose', 'px/40474280.jpg', { keep: 0.15 }),
  // colour variants are declared next to each product in merci-catalogue.js ([name, photo, '#hex'])
];

module.exports = { entries, CDN };
