// js/components/Pagination.js

export function renderPagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return '';

    let html = '<div class="pagination">';

    // Previous
    if (currentPage > 1) {
        html += `<a href="#" class="page-link" data-page="${currentPage - 1}">‹</a>`;
    } else {
        html += `<span class="page-link disabled">‹</span>`;
    }

    // Page numbers
    const pages = getPageRange(currentPage, totalPages);
    for (const page of pages) {
        if (page === 'ellipsis') {
            html += `<span class="page-link ellipsis">…</span>`;
        } else {
            html += `<a href="#" class="page-link ${page === currentPage ? 'active' : ''}" data-page="${page}">${page}</a>`;
        }
    }

    // Next
    if (currentPage < totalPages) {
        html += `<a href="#" class="page-link" data-page="${currentPage + 1}">›</a>`;
    } else {
        html += `<span class="page-link disabled">›</span>`;
    }

    html += '</div>';

    // Add event listeners
    setTimeout(() => {
        document.querySelectorAll('.pagination .page-link:not(.disabled):not(.ellipsis)').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = parseInt(link.dataset.page);
                if (page && onPageChange) {
                    onPageChange(page);
                }
            });
        });
    }, 0);

    return html;
}

function getPageRange(current, total) {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];
    let l;

    for (let i = 1; i <= total; i++) {
        if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
            range.push(i);
        }
    }

    for (const i of range) {
        if (l) {
            if (i - l === 2) {
                rangeWithDots.push(l + 1);
            } else if (i - l !== 1) {
                rangeWithDots.push('ellipsis');
            }
        }
        rangeWithDots.push(i);
        l = i;
    }

    return rangeWithDots;
}