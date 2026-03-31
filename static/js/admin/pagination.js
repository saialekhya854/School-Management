// ─────────────────────────────────────────────
//  pagination.js  —  reusable pagination
//  Place this file in:  static/js/pagination.js
//  Call in HTML:  <script src="/static/js/pagination.js"></script>
// ─────────────────────────────────────────────

/**
 * createPagination(total, limit, currentPage, onPageClick)
 *
 * @param {number}   total        - total number of records from server
 * @param {number}   limit        - records per page
 * @param {number}   currentPage  - currently active page number
 * @param {function} onPageClick  - function to call when a page button is clicked, receives page number
 *
 * Usage example:
 *   createPagination(result.total, limit, currentPage, (page) => loadTable(page));
 */
function createPagination(total, limit, currentPage, onPageClick) {
    const pages = Math.ceil(total / limit);
    const div = document.getElementById('pagination');

    if (!div) return;   // safety check — if no #pagination div, do nothing

    div.innerHTML = '';

    if (pages <= 1) return;   // no buttons needed for single page

    for (let i = 1; i <= pages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.className = `btn btn-sm me-1 ${i === currentPage ? 'btn-dark' : 'btn-outline-dark'}`;
        btn.disabled = (i === currentPage);
        btn.onclick = () => onPageClick(i);
        div.appendChild(btn);
    }
}