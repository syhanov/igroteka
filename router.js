const APP_BASE_URL = new URL('./', document.currentScript.src);
const BASE_PATH = APP_BASE_URL.pathname.replace(/\/$/, '');

function shouldHandleLinkClick(event, link) {
    if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || event.defaultPrevented) {
        return false
    }
    if(link.target.toLowerCase() === '_blank' || link.hasAttribute('download') || link.origin !== location.origin) {
        return false
    }
    return true
}

function resolveAssetUrl(relativePath) {
    return new URL(relativePath, APP_BASE_URL).pathname
}

class Router{
    #basePath;
    #routes;
    #onRoute;
    #onPopState;
    #onDocumentClick;
    #isStarted = false;

    constructor(options) {
        this.#basePath = options.basePath
        this.#routes = options.routes
        this.#onRoute = options.onRoute
        this.#onPopState = this.#handlePopState.bind(this);
        this.#onDocumentClick = this.#handleDocumentClick.bind(this);
    }

    buildHref(routeName, params = {}, query = null) {
        let path = this.#routes[routeName]
        if(!path) {
            throw new Error('Неизвестный маршрут: ' + routeName);
        }
        for (let [key, value] of Object.entries(params)) {
            path = path.replace(':' + key, encodeURIComponent(value))
        }
        if(query)   {
            let stringQuery = new URLSearchParams(query)
            let queryString  = stringQuery.toString()
            if(queryString) {
                path = path + '?' + queryString  
            }
        }
        path = this.#basePath + path;
        return path
    }

    toHref(appPathWithSearch) {
        if(this.#basePath !== '') {
            return this.#basePath + appPathWithSearch
        }
        return appPathWithSearch
    }

    createLink({ to, params, query, text, className = '' }) {
        let link = document.createElement('a');
        let href
        if(to[0] === '/') {
            href = this.toHref(to)
        }
        else {
            href = this.buildHref(to,params,query)
        }
        link.href = href
        link.textContent = text
        link.className = className
        return link
    }

    #stripBasePath(pathname) {
        if(this.#basePath === '') {
            return pathname
        }
        let result  = pathname.slice(this.#basePath.length )
        if(pathname.startsWith(this.#basePath) && (pathname[this.#basePath.length] === undefined || pathname[this.#basePath.length] === '/')) {
            if(result === '') {
                return '/'
            }
            else {
                return result
            }
        }
        return null
    }

    #matchRoute(appPath) {
        for (let [name, routePath] of Object.entries(this.#routes)) {
            let paramNames = [];

            let regexPath = routePath.replace(/:([^/]+)/g, function(match, paramName) {
                paramNames.push(paramName);
                return '([^/]+)';
            });

            let regex = new RegExp('^' + regexPath + '$');
            let match = appPath.match(regex);

            if (match) {
                let params = {};

                for (let i = 0; i < paramNames.length; i++) {
                    try {
                        params[paramNames[i]] = decodeURIComponent(match[i + 1]);
                    } catch (error) {
                        return {
                            name: 'not-found',
                            params: {}
                        };
                    }
                }

                return {
                    name: name,
                    params: params
                };
            }
        }

        return {
            name: 'not-found',
            params: {}
        };
    }

    resolve(pathname, search) {
        let appPath = this.#stripBasePath(pathname)
        if(appPath === null) {
            return {
                name: 'not-found',
                params: {},
                search: search,
                appPath: null
            };
        }
        let route = this.#matchRoute(appPath )
        return {
            name: route.name,
            params: route.params,
            search: search,
            appPath: appPath + search
        }
    }

    navigate(appPathWithSearch, { replace = false } = {}) {
        let href = this.toHref(appPathWithSearch)
        if (replace) {
            history.replaceState(null, '', href)
        }
        else {
            history.pushState(null, '', href)
        }
        let route = this.resolve(location.pathname, location.search)

        this.#onRoute(route);
    }

    start() {
        if(this.#isStarted) {
            return
        }
        window.addEventListener('popstate', this.#onPopState)
        document.addEventListener('click', this.#onDocumentClick)
        let route = this.resolve(location.pathname, location.search)
        this.#onRoute(route);
        this.#isStarted = true
    }

    destroy() {
        if(!this.#isStarted) {
            return
        }
        window.removeEventListener('popstate', this.#onPopState)
        document.removeEventListener('click', this.#onDocumentClick)
        this.#isStarted = false
    }

    #handlePopState() {
        let route = this.resolve(location.pathname, location.search)
        this.#onRoute(route);
    }

    #handleDocumentClick(event) {
        let link = event.target.closest('a');
        if (!link) {
            return;
        }
        if (!shouldHandleLinkClick(event, link)) {
            return;
        }
        if (
            link.hash &&
            link.pathname === location.pathname &&
            link.search === location.search
        ) {
            return;
        }
        if (link.pathname.endsWith('.html')) {
            return;
        }
        let appPath = this.#stripBasePath(link.pathname)
        if(appPath === null) {
            return
        }
        event.preventDefault()
        this.navigate(appPath + link.search)
    }

}

