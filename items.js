// Add a line here and its tag appears on tags.html.
const chain = '<path d="M12 8C12 34 22 44 32 44S52 34 52 8"/>';
export const ITEMS = [
  { id: 'M01', name: 'Locket', hi: 'लॉकेट', weight: 10, karat: 20,
    art: '<path d="M14 6L32 34L50 6"/><path class="f" d="M32 58C18 48 18 36 26 35c4 0 6 4 6 4s2-4 6-4c8 1 8 13-6 23z"/>' },
  { id: 'M02', name: 'Ring', hi: 'अंगूठी', weight: 4.5, karat: 22,
    art: '<circle class="t" cx="32" cy="40" r="17"/><path class="f" d="M24 10h16l6 7-14 13L18 17z"/>' },
  { id: 'M03', name: 'Chain', hi: 'चेन', weight: 15, karat: 22,
    art: '<ellipse class="t" cx="32" cy="32" rx="20" ry="25" stroke-dasharray="7 4"/>' },
  { id: 'M04', name: 'Bangle', hi: 'कंगन', weight: 18, karat: 22,
    art: '<circle class="t" cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="16"/>' },
  { id: 'M05', name: 'Earrings', hi: 'झुमके', weight: 8, karat: 22,
    art: '<path d="M18 8v14M46 8v14"/><path class="f" d="M7 42c0-26 22-26 22 0zM35 42c0-26 22-26 22 0z"/><path class="b" d="M10 50h17M38 50h17"/>' },
  { id: 'M06', name: 'Nose ring', hi: 'नथ', weight: 2.5, karat: 18,
    art: '<path class="t" d="M40 12A21 21 0 1 0 52 26"/><circle class="f" cx="20" cy="50" r="6"/><circle class="f" cx="33" cy="54" r="6"/>' },
  { id: 'M07', name: 'Mangalsutra', hi: 'मंगलसूत्र', weight: 25, karat: 22,
    art: '<path class="b" d="M10 8C10 32 20 42 32 42S54 32 54 8"/><circle class="f" cx="25" cy="51" r="7"/><circle class="f" cx="40" cy="51" r="7"/>' },
  { id: 'M08', name: 'Necklace', hi: 'हार', weight: 40, karat: 22,
    art: chain + '<path class="f" d="M32 44l7 9-7 8-7-8zM17 36l5 8-6 5-5-8zM47 36l-5 8 6 5 5-8z"/>' },
  { id: 'M09', name: 'Coin', hi: 'सिक्का', weight: 10, karat: 24,
    art: '<circle class="f" cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="19"/><path d="M25 23h14M25 30h14M27 23c10 0 10 13 0 13l10 9"/>' },
  { id: 'M10', name: 'Bracelet', hi: 'ब्रेसलेट', weight: 12, karat: 14,
    art: '<ellipse class="b" cx="32" cy="32" rx="25" ry="19"/><circle class="f" cx="32" cy="51" r="7"/>' },
];
export const artSvg = (item) =>
  `<svg class="art" viewBox="0 0 64 64" aria-hidden="true">${item?.art ?? '<path class="f" d="M20 16h24l10 12-22 26L10 28z"/>'}</svg>`;
