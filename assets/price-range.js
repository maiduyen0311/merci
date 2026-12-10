// <tm-price-range> — two-handle price slider of the collection sidebar (snippets/filters-price-slider.liquid).
// The handles and the typed values move together; on change the range is written to the hidden
// filter.v.price.gte / .lte inputs (currency units, e.g. 5 or 20.40 — shopify.dev "Storefront filtering") and the
// change event reaches the sidebar form, which reloads the results (common/js/modules/filters.js).
// The ends of the slider mean "no limit": the field is left empty.
(() => {
  class MerciPriceRange extends HTMLElement {
    connectedCallback() {
      this.min = Number(this.dataset.min || 0);
      this.max = Number(this.dataset.max || 200);
      this.from = this.querySelector('.sidebar-price__input--from');
      this.to = this.querySelector('.sidebar-price__input--to');
      this.fromLabel = this.querySelector('[data-from-value]');
      this.toLabel = this.querySelector('[data-to-value]');
      this.fill = this.querySelector('[data-fill]');
      this.fromField = this.querySelector('[data-from-field]');
      this.toField = this.querySelector('[data-to-field]');
      this.gte = this.querySelector('[data-price-gte]');
      this.lte = this.querySelector('[data-price-lte]');
      if (!this.from || !this.to || !this.fill) return;

      // Initialise from URL params (currency units, same as the slider)
      const params = new URL(window.location.href).searchParams;
      const gte = parseFloat(params.get('filter.v.price.gte'));
      const lte = parseFloat(params.get('filter.v.price.lte'));
      if (Number.isFinite(gte) && gte > 0) {
        this.from.value = Math.max(this.min, Math.min(this.max, Math.floor(gte)));
      }
      if (Number.isFinite(lte) && lte > 0) {
        this.to.value = Math.max(this.min, Math.min(this.max, Math.ceil(lte)));
      }

      this._onInput = this._onInput.bind(this);
      this._onChange = this._onChange.bind(this);
      this.from.addEventListener('input', this._onInput);
      this.to.addEventListener('input', this._onInput);
      this.from.addEventListener('change', this._onChange);
      this.to.addEventListener('change', this._onChange);

      // Typed values: move the handles, submit on change / Enter
      [[this.fromField, this.from], [this.toField, this.to]].forEach(([field, range]) => {
        if (!field) return;
        field.addEventListener('input', () => {
          const v = Number(field.value);
          if (Number.isFinite(v)) { range.value = Math.max(this.min, Math.min(this.max, v)); this._sync(true); }
        });
        field.addEventListener('change', this._onChange);
      });

      this._sync();
      if (this.gte && Number.isFinite(gte) && gte > 0) this.gte.value = String(gte);
      if (this.lte && Number.isFinite(lte) && lte > 0) this.lte.value = String(lte);
    }

    _sync(fromField) {
      let lo = Number(this.from.value);
      let hi = Number(this.to.value);
      if (lo > hi) [lo, hi] = [hi, lo];
      const span = Math.max(1, this.max - this.min);
      const left = ((lo - this.min) / span) * 100;
      const right = 100 - ((hi - this.min) / span) * 100;
      this.fill.style.insetInlineStart = left + '%';
      this.fill.style.insetInlineEnd = right + '%';
      if (this.fromLabel) this.fromLabel.textContent = lo;
      if (this.toLabel) this.toLabel.textContent = hi;
      if (!fromField) {
        if (this.fromField) this.fromField.value = lo;
        if (this.toField) this.toField.value = hi;
      }
    }

    _onInput() {
      this._sync();
    }

    _onChange() {
      const lo = Math.min(Number(this.from.value), Number(this.to.value));
      const hi = Math.max(Number(this.from.value), Number(this.to.value));
      if (this.gte) this.gte.value = lo <= this.min ? '' : String(lo);
      if (this.lte) this.lte.value = hi >= this.max ? '' : String(hi);
    }
  }
  if (!customElements.get('tm-price-range')) {
    customElements.define('tm-price-range', MerciPriceRange);
  }
})();
