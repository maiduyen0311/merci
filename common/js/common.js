// Theme boot — vanilla. No jQuery, no Slick.
// Replaces the former `$(boot)` / `$(window).on('load')` pattern.

import { languageflag } from './modules/lang';
import { initAllSliders, refreshAllSliders } from './modules/carousel';
import { flashDealsCountdown, destroyFlashDealsCountdown } from './modules/flash-deals-countdown';
import { tabList, accordionTabs } from './modules/tabs';
import Wishlist from './modules/wishlist.js';
import SwatchHover from './modules/swatch-hover.js';
import MobileDrawer from './modules/mobile-drawer.js';
import Cart, { addToCart, openDrawer, closeDrawer } from './modules/cart.js';
import Qty from './modules/qty.js';
import Filters from './modules/filters.js';
import QuickView from './modules/quick-view.js';
import CategoriesMenu from './modules/categories-menu.js';
import CookieConsent from './modules/cookie-consent.js';
import FreeShippingBar from './modules/free-shipping-bar.js';
import SocialProof from './modules/social-proof.js';
import HeaderFixed from './modules/header-fixed.js';
import NewsletterPopup from './modules/newsletter-popup.js';
import HeaderTopDropdown from './modules/header-top-dropdown.js';
import CurrencyConverter from './modules/currency-converter.js';
import DeliveryEstimate from './modules/delivery-estimate.js';
import CartUpsell from './modules/cart-upsell.js';
import CardQuickAdd from './modules/card-quick-add.js';
import MobileBottomBar from './modules/mobile-bottom-bar.js';
import SizeFinder from './modules/size-finder.js';
import AnnouncementBar from './modules/announcement-bar.js';
import BackToTop from './modules/back-to-top.js';
import SearchCategory from './modules/search-category.js';
import StyleSwitcher from './modules/style-switcher.js';
import CollectionView from './modules/collection-view.js';
import CartPage from './modules/cart-page.js';
import HeaderAccount from './modules/header-account.js';
import MiniCart, { toast } from './modules/mini-cart.js';
import DealProduct from './modules/deal-product.js';
import ProductBundle from './modules/product-bundle.js';
import SalesPopup from './modules/sales-popup.js';
import CardActions from './modules/card-actions.js';
import WishlistPage from './modules/wishlist-page.js';
import ComparePage from './modules/compare-page.js';
import McVideoPopup from './modules/mc-video-popup.js';
import { McArt } from './modules/mc-art.js';
import Reveal from './modules/reveal.js';
import VideoPoster from './modules/video-poster.js';
import RelatedProducts from './modules/related-products.js';
import AddressBook from './modules/address-book.js';
import SearchBox from './modules/search-box.js';
import './modules/tm-scroller.js'; // defines <tm-scroller>
import { formatMoney } from './modules/money.js';

window.TmMoney = { formatMoney }; // for inline section scripts (PDP)
// for the separate bundles (assets/restock-form.js, try-on.js, video-reels.js, shop-the-look.js) and inline section scripts
window.TmCart = { addToCart, toast, open: openDrawer, close: closeDrawer };

const initThemeScripts = () => {
  languageflag();
  initAllSliders();
  flashDealsCountdown();
  tabList();
  accordionTabs();
  Wishlist.init();
  SwatchHover.init();
  MobileDrawer.init();
  Cart.init();
  Qty.init();
  Filters.init();
  QuickView.init();
  CategoriesMenu.init();
  CookieConsent.init();
  FreeShippingBar.init();
  SocialProof.init();
  HeaderFixed.init();
  NewsletterPopup.init();
  HeaderTopDropdown.init();
  CurrencyConverter.init();
  DeliveryEstimate.init();
  CartUpsell.init();
  CardQuickAdd.init();
  MobileBottomBar.init();
  SizeFinder.init();
  AnnouncementBar.init();
  BackToTop.init();
  SearchCategory.init();
  StyleSwitcher.init();
  CollectionView.init();
  CartPage.init();
  HeaderAccount.init();
  MiniCart.init();
  DealProduct.init();
  ProductBundle.init();
  SalesPopup.init();
  CardActions.init();
  WishlistPage.init();
  ComparePage.init();
  McVideoPopup.init();
  McArt.init();
  Reveal.init();
  VideoPoster.init();
  RelatedProducts.init();
  AddressBook.init();
  SearchBox.init();
};

const onReady = (fn) => {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn, { once: true });
  } else {
    fn();
  }
};

onReady(initThemeScripts);

window.addEventListener('load', () => {
  // `load` runs after images/fonts settle — re-poke sliders so they reflect
  // any post-paint layout shifts. Cheap no-op when nothing changed.
  refreshAllSliders();
});

document.addEventListener('shopify:section:load', () => {
  // Theme Editor re-renders a section: clear timers, then re-run init.
  setTimeout(() => {
    destroyFlashDealsCountdown();
    document.querySelectorAll('[data-tabs-root][data-tabs-init]').forEach((root) => {
      delete root.dataset.tabsInit;
    });
    initThemeScripts();
  }, 50);
});

// Content injected client-side (e.g. Recently Viewed cards) — bind card behaviours only.
document.addEventListener('tm:content-loaded', () => {
  Wishlist.init();
  SwatchHover.init();
  QuickView.init();
  CardActions.init();
  CardQuickAdd.init();
});

document.addEventListener('shopify:section:reorder', () => {
  setTimeout(initThemeScripts, 50);
});
