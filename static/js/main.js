(function () {
  const grid = document.getElementById('csResultsGrid');
  if (!grid) return; // only run on the search page

  const resultCount = document.getElementById('csResultCount');
  const pagination = document.getElementById('csPagination');

  const fQ = document.getElementById('fQ');
  const fLocation = document.getElementById('fLocation');
  const fCategory = document.getElementById('fCategory');
  const fSort = document.getElementById('fSort');
  const fMaxPrice = document.getElementById('fMaxPrice');
  const priceLabel = document.getElementById('priceLabel');
  const fAvailability = document.getElementById('fAvailability');
  const fVerified = document.getElementById('fVerified');
  const minRatingRadios = document.querySelectorAll('input[name="min_rating"]');

  let currentPage = 1;
  let debounceTimer = null;

  function buildParams(page) {
    const params = new URLSearchParams();
    if (fQ.value.trim()) params.set('q', fQ.value.trim());
    if (fLocation.value.trim()) params.set('location', fLocation.value.trim());
    if (fCategory.value) params.set('category', fCategory.value);
    if (fSort.value) params.set('sort', fSort.value);
    if (fMaxPrice.value && Number(fMaxPrice.value) < 2000) params.set('max_price', fMaxPrice.value);
    if (fAvailability.value) params.set('availability', fAvailability.value);
    if (fVerified.checked) params.set('verified', '1');
    const checkedRating = document.querySelector('input[name="min_rating"]:checked');
    if (checkedRating && checkedRating.value) params.set('min_rating', checkedRating.value);
    params.set('page', page);
    return params;
  }

  function showSkeleton() {
    grid.innerHTML = Array.from({ length: 6 }).map(() =>
      '<div class="col-md-6 col-lg-4"><div class="cs-skeleton cs-skeleton-card"></div></div>'
    ).join('');
  }

  function renderPagination(data) {
    if (data.total_pages <= 1) { pagination.innerHTML = ''; return; }
    let html = '<ul class="pagination justify-content-center">';
    html += `<li class="page-item ${data.has_previous ? '' : 'disabled'}">
      <button class="page-link" data-page="${data.current_page - 1}">Previous</button></li>`;
    for (let p = 1; p <= data.total_pages; p++) {
      html += `<li class="page-item ${p === data.current_page ? 'active' : ''}">
        <button class="page-link" data-page="${p}">${p}</button></li>`;
    }
    html += `<li class="page-item ${data.has_next ? '' : 'disabled'}">
      <button class="page-link" data-page="${data.current_page + 1}">Next</button></li>`;
    html += '</ul>';
    pagination.innerHTML = html;

    pagination.querySelectorAll('.page-link').forEach(btn => {
      btn.addEventListener('click', () => {
        currentPage = Number(btn.dataset.page);
        fetchResults();
        window.scrollTo({ top: grid.offsetTop - 100, behavior: 'smooth' });
      });
    });
  }

  function fetchResults() {
    showSkeleton();
    const params = buildParams(currentPage);
    fetch('/api/search/?' + params.toString())
      .then(res => res.json())
      .then(data => {
        grid.innerHTML = data.html;
        resultCount.textContent = `${data.count} provider${data.count === 1 ? '' : 's'} found`;
        renderPagination(data);
      })
      .catch(() => {
        resultCount.textContent = 'Something went wrong loading results.';
        grid.innerHTML = '';
      });
  }

  function debouncedFetch() {
    currentPage = 1;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(fetchResults, 350);
  }

  [fQ, fLocation].forEach(el => el.addEventListener('input', debouncedFetch));
  [fCategory, fSort, fAvailability].forEach(el => el.addEventListener('change', () => { currentPage = 1; fetchResults(); }));
  fVerified.addEventListener('change', () => { currentPage = 1; fetchResults(); });
  minRatingRadios.forEach(el => el.addEventListener('change', () => { currentPage = 1; fetchResults(); }));
  fMaxPrice.addEventListener('input', () => {
    priceLabel.textContent = Number(fMaxPrice.value) >= 2000 ? '₹2000+' : '₹' + fMaxPrice.value;
  });
  fMaxPrice.addEventListener('change', () => { currentPage = 1; fetchResults(); });

  document.getElementById('csFilterForm').addEventListener('submit', e => {
    e.preventDefault();
    currentPage = 1;
    fetchResults();
  });

  // initial load
  fetchResults();
})();

/* --- Booking stepper (only runs if the stepper markup is present) --- */
(function () {
  const stepper = document.querySelector('.cs-stepper');
  if (!stepper) return;

  const steps = Array.from(document.querySelectorAll('.cs-step'));
  const panes = Array.from(document.querySelectorAll('.cs-step-pane'));
  const nextBtns = document.querySelectorAll('[data-step-next]');
  const prevBtns = document.querySelectorAll('[data-step-prev]');
  let current = 0;

  function goTo(index) {
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === index);
      s.classList.toggle('done', i < index);
    });
    document.querySelectorAll('.cs-step-line').forEach((line, i) => {
      line.classList.toggle('done', i < index);
    });
    panes.forEach((p, i) => p.classList.toggle('active', i === index));
    current = index;
  }

  nextBtns.forEach(btn => btn.addEventListener('click', () => {
    if (current < panes.length - 1) goTo(current + 1);
  }));
  prevBtns.forEach(btn => btn.addEventListener('click', () => {
    if (current > 0) goTo(current - 1);
  }));

  goTo(0);
})();
