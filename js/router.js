// js/router.js - 完整替换
import { store } from './store.js';

class Router {
    constructor() {
        this.routes = [];
        this.currentPath = '';
        this.currentParams = {};
        this.currentQuery = {};
        this.contentElement = document.getElementById('content');
        this.notFoundHandler = null;
        this._handleLinkClick = this._handleLinkClick.bind(this);
        window.addEventListener('popstate', () => this.handlePopState());
    }

    addRoute(path, handler, options = {}) {
        this.routes.push({
            path,
            handler,
            protected: options.protected || false
        });
        return this;
    }

    setNotFound(handler) {
        this.notFoundHandler = handler;
        return this;
    }

    matchRoute(pathname) {
        for (const route of this.routes) {
            const pattern = this.pathToRegex(route.path);
            const match = pathname.match(pattern);
            if (match) {
                // 提取参数
                const params = {};
                const paramNames = (route.path.match(/:[a-zA-Z]+/g) || []).map(p => p.slice(1));
                paramNames.forEach((name, index) => {
                    params[name] = match[index + 1];
                });
                return {
                    route,
                    params
                };
            }
        }
        return null;
    }

    // ✅ 最简单的 pathToRegex
    pathToRegex(path) {
        // 将 :param 替换为 ([^/]+)
        const pattern = path.replace(/:[a-zA-Z]+/g, '([^/]+)');
        return new RegExp(`^${pattern}$`);
    }

    parseQuery(queryString) {
        const params = new URLSearchParams(queryString);
        const result = {};
        for (const [key, value] of params) {
            if (result[key] !== undefined) {
                if (Array.isArray(result[key])) {
                    result[key].push(value);
                } else {
                    result[key] = [result[key], value];
                }
            } else {
                result[key] = value;
            }
        }
        return result;
    }

    navigate(path, push = true) {
        const [pathname, queryString] = path.split('?');
        const query = this.parseQuery(queryString || '');

        const match = this.matchRoute(pathname);

        if (!match) {
            if (this.notFoundHandler) {
                this.notFoundHandler({ path: pathname });
            } else {
                this.contentElement.innerHTML = `
                    <div class="page-container">
                        <h1>404 - Page Not Found</h1>
                        <p>The page "${pathname}" does not exist.</p>
                        <a href="/" data-link>Go to Home</a>
                    </div>
                `;
                this.handleDataLinks();
            }
            this.currentPath = pathname;
            return;
        }

        const { route, params } = match;

        if (route.protected && !store.isAuthenticated()) {
            this.navigate('/login', push);
            return;
        }

        this.currentPath = pathname;
        this.currentParams = params;
        this.currentQuery = query;

        if (push) {
            window.history.pushState({ path: pathname, query, params }, '', path);
        }

        const state = store.getState();
        route.handler({ params, query, state });
        this.handleDataLinks();
    }

    handlePopState() {
        const currentPath = window.location.pathname + window.location.search;
        this.navigate(currentPath, false);
    }

    handleDataLinks() {
        document.querySelectorAll('[data-link]').forEach(link => {
            link.removeEventListener('click', this._handleLinkClick);
            link.addEventListener('click', this._handleLinkClick);
        });
    }

    _handleLinkClick(e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        if (href) {
            router.navigate(href);
        }
    }

    init() {
        const initialPath = window.location.pathname + window.location.search;
        this.navigate(initialPath, false);
    }
}

export const router = new Router();