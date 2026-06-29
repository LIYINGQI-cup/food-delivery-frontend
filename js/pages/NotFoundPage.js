// js/pages/NotFoundPage.js
import { router } from '../router.js';

export function renderNotFoundPage({ path } = {}) {
    const content = document.getElementById('content');

    content.innerHTML = `
        <div class="page-container" style="text-align:center;padding:60px 20px;">
            <h1 style="font-size:72px;color:#e74c3c;">404</h1>
            <h2>Page Not Found</h2>
            <p style="color:#888;margin:16px 0;">The page "${path || ''}" does not exist.</p>
            <a href="/" data-link class="btn btn-primary">Go to Home</a>
        </div>
    `;

    document.querySelectorAll('[data-link]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href) router.navigate(href);
        });
    });
}