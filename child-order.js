/**
 * child-order.js
 * Standalone module for sorting siblings/generations by childOrder (1, 2, 3, ...)
 * and building generation/relationship selectors inside #memberModal.
 */
window.ChildOrder = (() => {
  function parseOrder(val) {
    const num = parseInt(val, 10);
    return Number.isFinite(num) && num > 0 ? num : Infinity;
  }

  function compareMembers(a, b) {
    const oa = parseOrder(a?.childOrder);
    const ob = parseOrder(b?.childOrder);
    if (oa !== ob) return oa - ob;
    return String(a?.name || '').localeCompare(String(b?.name || ''), 'id');
  }

  function sortList(list, getById) {
    return [...(list || [])].sort((x, y) => {
      const a = typeof x === 'string' ? getById?.(x) : x;
      const b = typeof y === 'string' ? getById?.(y) : y;
      return compareMembers(a, b);
    });
  }

  function ensureModalControls(formEl) {
    if (!formEl || document.getElementById('formChildOrder')) return;

    const container = document.createElement('div');
    container.id = 'childOrderAddon';
    container.className = 'grid grid-cols-2 gap-3 pt-2 border-t border-cream-200';
    container.innerHTML = `
      <div>
        <label class="block text-xs font-semibold text-charcoal-800 mb-1">Urutan Anak (No.)</label>
        <input
          type="number"
          id="formChildOrder"
          min="1"
          max="99"
          placeholder="1, 2, 3..."
          class="w-full px-3 py-2 text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-500/30 focus:border-sage-500"
        />
      </div>
      <div>
        <label class="block text-xs font-semibold text-charcoal-800 mb-1">Generasi (Referensi)</label>
        <select
          id="formGenRef"
          class="w-full px-3 py-2 text-sm rounded-xl border border-cream-300 bg-cream-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-500/30 focus:border-sage-500"
        >
          <option value="">Otomatis</option>
        </select>
      </div>
    `;

    const submitRow = formEl.querySelector('button[type="submit"]')?.closest('div');
    if (submitRow) {
      formEl.insertBefore(container, submitRow);
    } else {
      formEl.appendChild(container);
    }
  }

  function populateGenerations(positionsMap) {
    const select = document.getElementById('formGenRef');
    if (!select) return;
    const gens = Array.from(new Set(Array.from(positionsMap?.values() || []).map(p => p.gen))).sort((a, b) => a - b);
    const maxGen = gens.length ? Math.max(...gens) + 1 : 0;
    const options = ['<option value="">Otomatis</option>'];
    for (let g = 0; g <= maxGen; g++) {
      options.push(`<option value="${g}">Generasi ${g + 1}</option>`);
    }
    select.innerHTML = options.join('');
  }

  function renderOrderBadge(member) {
    const order = parseOrder(member?.childOrder);
    if (!Number.isFinite(order)) return '';
    return `<span class="px-1.5 py-0.5 rounded bg-sage-50 text-sage-700 border border-sage-200 text-[10px] font-semibold">No. ${order}</span>`;
  }

  return {
    parseOrder,
    compareMembers,
    sortList,
    ensureModalControls,
    populateGenerations,
    renderOrderBadge
  };
})();