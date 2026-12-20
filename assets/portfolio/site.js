(() => {
  const select = document.querySelector('#topic');
  if (!select) return;
  const papers = Array.from(document.querySelectorAll('.papers > li'));
  const applyFilter = () => {
    let visible = 0;
    for (const paper of papers) {
      paper.hidden = select.value !== 'All' && !paper.dataset.topics.split('|').includes(select.value);
      if (!paper.hidden) visible++;
    }
    document.querySelector('#paper-count').textContent = visible + ' publications shown';
  };
  function revealPaper() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.hidden && papers.includes(target)) {
      select.value = 'All';
      applyFilter();
      target.scrollIntoView();
    }
  }
  select.closest('.filters').hidden = false;
  select.addEventListener('change', applyFilter);
  window.addEventListener('hashchange', revealPaper);
  window.addEventListener('pageshow', () => { applyFilter(); revealPaper(); });
})();
