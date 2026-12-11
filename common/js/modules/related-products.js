// "You may also like" on the product page (sections/related-products.liquid).
//
// Shopify only works out product recommendations when the section is requested through the recommendations URL,
// so the page itself shows products of the same collection. Shortly before the section scrolls into view, this
// asks for the section again with ?product_id=&section_id= and, when Shopify has recommendations, swaps them in.
// The new cards then get their wishlist / quick view / swatch behaviour through 'tm:content-loaded'.

async function load(box) {
  const url = `${box.dataset.url}&product_id=${box.dataset.productId}&section_id=${box.dataset.sectionId}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return;
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    const fresh = doc.querySelector('[data-related-products]');
    if (!fresh || !fresh.innerHTML.trim()) return;
    box.innerHTML = fresh.innerHTML;
    box.classList.add('is-loaded');
    document.dispatchEvent(new CustomEvent('tm:content-loaded', { detail: { root: box } }));
  } catch (e) {
    // offline / blocked: the collection products stay
  }
}

const observer =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            load(entry.target);
          });
        },
        { rootMargin: '0px 0px 400px 0px' }
      )
    : null;

function init() {
  document.querySelectorAll('[data-related-products]:not([data-related-bound])').forEach((box) => {
    box.setAttribute('data-related-bound', '');
    if (!box.dataset.url || !box.dataset.productId) return;
    if (observer) observer.observe(box);
    else load(box);
  });
}

export default { init };
