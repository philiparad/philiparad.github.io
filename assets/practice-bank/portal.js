(() => {
  'use strict';
  const input = document.getElementById('bank-search');
  if (!input) return;
  const groups = [...document.querySelectorAll('main .group')];
  const banks = [...document.querySelectorAll('main a.bank')];
  const count = document.getElementById('bank-search-count');
  const normalize = s => s.normalize('NFKC').replace(/[־–—-]/g,' ').toLocaleLowerCase('he').replace(/\s+/g,' ').trim();
  const update = () => {
    const query = normalize(input.value).split(' ').filter(Boolean);
    for (const link of banks) {
      const key = normalize(link.innerText+' '+link.closest('section').querySelector('h2').textContent+' '+link.getAttribute('href'));
      link.parentElement.hidden = !query.every(word => key.includes(word));
    }
    groups.forEach(group => { group.hidden = !group.querySelector('li:not([hidden])'); });
    const n = banks.filter(link => !link.parentElement.hidden).length;
    count.textContent = n ? 'מאגרים מוצגים: '+n+' מתוך '+banks.length : 'לא נמצאו מאגרים. נסו מילת חיפוש אחרת.';
  };
  input.addEventListener('input',update);
  input.closest('.portal-search').hidden = false;
  update();
})();
