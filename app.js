//Блок 1. Селекторы и исходные значения
const catalog = document.querySelector('.games__cards')

const overlay = document.querySelector('.modal-overlay')

const input = document.querySelector('.filter-form__search');
const form = document.querySelector('.filter-form')

const cards = document.querySelectorAll('.game-card')
const debouncedSearch = debounce(debounceQueryChange , 300)
const gamesCount = document.querySelector('.games__count')
const platformsSelect = document.getElementById('platforma')
const genresSelect = document.getElementById('zhanr')
const sortFilteredGames = document.getElementById('sort')
const resetButton = document.getElementById('catalog-reset-button')

const slider = document.querySelector('.catalog__slider');
const track = document.querySelector('.catalog__featured-games');
const next = document.querySelector('.slider__btn--next');
const prev = document.querySelector('.slider__btn--prev');
const trackCards = track.querySelectorAll('.game-card');

let allCards;
let index = 2;
let isAnimating = false;
let isSliderInitialized = false;

const sliderMedia = window.matchMedia('(min-width: 1920px)');

const apiForm = document.getElementById('api__form');
const apiPassword = document.getElementById('password');
const seePasswordButton = document.querySelector('.login__password-toggle')
const apiConnectButton = document.querySelector('.login__button--connect')
const apiDeleteButton = document.querySelector('.login__button--delete')
const apiApprowMessage = document.querySelector('.api__approw')
const apiDeclineMessage = document.querySelector('.api__decline')
const apiDisconnectedMessage = document.querySelector('.api__disconnected')
const apiStorageErrorMessage = document.querySelector('.api__storage-error')

let apiController = null;
let searchController = null;
let gameController = null;
let gameRequestVersion = 0;


const catalogLoading = document.querySelector('.catalog__loading');
const catalogState = document.querySelector('.catalog__state');

const timeoutWrapper = document.querySelector('.catalog__timeout-wrapper');
const wrongKeyWrapper = document.querySelector('.catalog__wrong-key-wrapper');
const noMatchesWrapper = document.querySelector('.catalog__no-matches-wrapper');
const apiDisconnectedWrapper = document.querySelector('.catalog__disconnected-wrapper')
const pageEmptyWrapper = document.querySelector('.catalog__page-empty-wrapper');

const timeoutReconnectButton = document.querySelector('.catalog__timeout-reconnect-button')
const timeoutCheckKeyButton = document.querySelector('.catalog__timeout-check-key-button')
const noMatchesDropFiltrsButton = document.querySelector('.catalog__no-matches-drop-filtrs-button')
const noMatchesShowAllGamesButton = document.querySelector('.catalog__no-matches-show-all-games-button')
const DisconnectedConnectButton = document.querySelector('.catalog__disconnected-connect-button')
const fixKeyButton = document.querySelector('.catalog__fix-key-button')
const firstPageButton = document.querySelector('.catalog__page-empty-first-page-button');

const wrongKeyHttpStatus = document.querySelector('.catalog__wrong-key-http-status')
const wrongKeyTextLabel = document.querySelector('.catalog__wrong-key-text-label')
const wrongKeyTextDescription = document.querySelector('.catalog__wrong-key-text-description')
const timeoutTextLabel = document.querySelector('.catalog__timeout-text-label')
const timeoutTextDescription = document.querySelector('.catalog__timeout-text-description')
const timeoutHttpStatus = document.querySelector('.catalog__timeout-http-status')
const noMatchesText = document.getElementById('nomatchestext')


const paginationContainer = document.querySelector('.games__pagination')
const paginationNumbers = document.querySelector('.pagination__pages')
const prevPageButtonArrow = document.querySelector('.pagination__button--prev')
const nextPageButtonArrow = document.querySelector('.pagination__button--next')
const pagesCount = document.querySelector('.pagination__count')

let requestVersion = 0;

const catalogScreen = document.querySelector('#catalog-screen');
const gameScreen = document.querySelector('#game-screen');
const thumbnails = document.querySelector('.game__thumbnails')
const notFound = document.querySelector('.not-found-screan')

const gamePageRating = document.querySelector('.game__rating')
const gamePageMetacritic = document.querySelector('.game__metacritic')
const gamePageTitle = document.querySelector('.game__title')
const gamePageButton = document.querySelector('.game__button')
const gamePageMainDescription = document.querySelector('.description__main')
const gamePageReleased = document.querySelector('.released__content')
const gamePageDeveloper = document.querySelector('.developer__content')
const gamePagePublisher = document.querySelector('.publisher__content')
const gamePageGenresList = document.querySelector('.badge__genres-list')
const gamePagePlatformsList = document.querySelector('.badge__platforms-list')
const gamePageImage = document.querySelector('.game__image')
const gamePageThumbnails = document.querySelector('.game__thumbnails')

const gamePagePrevButton = document.querySelector('.game__arrow--prev');
const gamePageNextButton = document.querySelector('.game__arrow--next');
let currentScreenshotIndex = 0;
let currentScreenshot = []

const gameReconnectButton = document.getElementById('game-retry-button')

const API_BASE_URL = 'https://api.rawg.io/api/';

const initialState = {
    authStatus: 'disconnected',
    apiKey: null,

    dictionaries: {
        genres: [],
        platforms: []
    },

    dictionariesStatus: 'idle',
    authError: null,

    catalogQuery: {
        query: '',
        genre: '',
        platform: '',
        sort: 'default',
        page: 1
    },

    catalogView: {
        status: 'disconnected',
        games: [],
        count: 0,
        next: null,
        previous: null,
        error: null,
        errorType: null
    },

    lastCatalogUrl: null,

    gameView: {
        status: 'idle',
        game: null,
        error: null,
        screenshots: []
    }
};

const store = new Store(initialState)

store.subscribe(function(next, prev) {
    if(next.catalogView !== prev.catalogView) {
        renderGamesState();
    }
    if(next.gameView !== prev.gameView) {
        renderGameState(next.gameView.status);

        if(next.gameView.status === 'success') {
            updateDocumentTitle({
                name: 'game'
            });
        }
    }
});

function handleRoute(route) {
    updateDocumentTitle(route);
    setApiRequiredScreen(false);
    switchScreen(route.name); 

    if (route.name === 'not-found') {
        cancelGameDetails();
    }
    else if (route.name === 'catalog') {
        cancelGameDetails();

        let state = store.getState();

        if (state.apiKey && state.authStatus !== 'connected') {
            connectToApi(state.apiKey);
        }
    }
    else if (route.name === 'game') {
        if (!isValidGameId(route.params.id)) {
            cancelGameDetails();
            store.setState({
                gameView: {
                    status: 'not-found',
                    game: null,
                    error: null
                }
            });
        }
        else if (!store.getState().apiKey) {
            switchScreen('catalog');
            setApiRequiredScreen(true);
            return;
        }
        else {
            switchScreen('game');
            loadGameDetails(route.params.id);
        }
    }
}

function setApiRequiredScreen(isRequired) {
    catalogScreen.classList.toggle('is-api-required', isRequired);
}

const router = new Router({
    basePath: BASE_PATH,
    routes: {
        catalog: '/',
        game: '/game/:id'
    },
    onRoute: handleRoute
}); 

function updateGameBackLinks(url) {
    document.querySelectorAll('.game__back-link')
        .forEach(function(link) {
            link.href = url;
        });
}

function switchScreen(screenName) {
    if(screenName === 'catalog') {
        catalogScreen.classList.remove('is-hidden')
        gameScreen .classList.add('is-hidden')
        notFound .classList.add('is-hidden')
    }
    else if(screenName === 'game') {
        catalogScreen.classList.add('is-hidden')
        notFound.classList.add('is-hidden')
        gameScreen .classList.remove('is-hidden')
    }
    else if (screenName === 'not-found') {
        notFound.classList.remove('is-hidden')
        gameScreen .classList.add('is-hidden')
        catalogScreen .classList.add('is-hidden')
    }
}

function renderGameState(status) {
    let gameState = document.querySelector('.game__state');
    let gameContent = document.querySelector('.game');

    let loading = document.querySelector('.game__state-panel--loading');
    let error = document.querySelector('.game__state-panel--error');
    let notFound = document.querySelector('.game__state-panel--not-found');

    gameState.classList.toggle('is-hidden', status === 'success');
    gameContent.classList.toggle('is-hidden', status !== 'success');

    loading.classList.toggle('is-hidden', status !== 'loading');
    error.classList.toggle('is-hidden', status !== 'error');
    notFound.classList.toggle('is-hidden', status !== 'not-found');

    if (status === 'success') {
        let gameView = store.getState().gameView;

        renderGameContent(gameView.game);
        renderGameScreenshots(gameView.screenshots);
    }
}

document.querySelectorAll('img[src]').forEach(function(img) {
    img.src = resolveAssetUrl(img.getAttribute('src'))
})
document.querySelectorAll('source[srcset]').forEach(function(source) {
    let srcset = source.getAttribute('srcset');

    source.setAttribute('srcset', srcset.replace(
        /styles\/assets\/[^\s,]+/g,
        function(path) {
            return resolveAssetUrl(path);
        }
    ));
});
//Блок 2. Запуск

function restoreSpaRedirect() {
    let saved;

    try {
        saved = sessionStorage.getItem('igroteka:spa-redirect');
        sessionStorage.removeItem('igroteka:spa-redirect');
    }
    catch(error) {
        return;
    }

    if(!saved) {
        return;
    }

    let targetUrl;

    try {
        targetUrl = new URL(saved, location.origin);
    }
    catch(error) {
        return;
    }

    if(targetUrl.origin !== location.origin) {
        return;
    }

    let isAppPath = targetUrl.pathname === BASE_PATH ||
        targetUrl.pathname.startsWith(BASE_PATH + '/');

    if(!isAppPath) {
        return;
    }

    history.replaceState(null, '', targetUrl);
}

async function init() {
    document.querySelectorAll('a[href="/"]').forEach(function(link) {
        link.href = router.buildHref('catalog');
    });

    apiAutoConnect()
    restoreSpaRedirect()
    router.start()
    renderGamesState()
}


init()


//Блок 3. Управление приложением

handleSliderMediaChange();

sliderMedia.addEventListener('change', handleSliderMediaChange);


apiForm.addEventListener("submit", function(event) {
    event.preventDefault();

    let newApiKey = getAndSaveApiKey()
    
    if(!newApiKey) {
        return
    }
    
    connectToApi(newApiKey);
})
seePasswordButton.addEventListener('pointerdown', function() {
    apiPassword.type = 'text'
})
document.addEventListener('pointerup', function() {
    apiPassword.type = 'password'
})
document.addEventListener('pointercancel', function() {
    apiPassword.type = 'password'
})
window.addEventListener('blur', function() {
    apiPassword.type = 'password'
})
apiDeleteButton.addEventListener('click', function() {
    deleteApiKey()
})

timeoutReconnectButton.addEventListener('click', function() {
    cancelPendingSearch()
    searchGames();
})
timeoutCheckKeyButton.addEventListener('click', function() {
    apiPassword.focus();
})
noMatchesDropFiltrsButton.addEventListener('click', function() {
    cancelPendingSearch()
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: 1,
            genre: '',
            platform: '',
            sort: 'default',
        }
    })

    syncFormWithState(store.getState().catalogQuery)
    searchGames();
})
noMatchesShowAllGamesButton.addEventListener('click', function() {
    cancelPendingSearch()
    store.setState({
        catalogQuery: {
            query: '',
            page: 1,
            genre: '',
            platform: '',
            sort: 'default',
        }
    })
    syncFormWithState(store.getState().catalogQuery)
    searchGames();
})
DisconnectedConnectButton.addEventListener('click', function() {
    apiPassword.focus();
})
fixKeyButton.addEventListener('click', function() {
    apiPassword.focus();
})
firstPageButton.addEventListener('click', function() {
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: 1
        }
    });
    searchGames();
});

gamePageThumbnails.addEventListener('click', function(event) {
    let thumbnail = event.target.closest('.game__thumbnail');
        if(!thumbnail) {
            return
        }
    let allThumbnails = gamePageThumbnails.querySelectorAll('.game__thumbnail');
    currentScreenshotIndex = Array.from(allThumbnails).indexOf(thumbnail);
    showScreenshot(currentScreenshotIndex)
});

gamePageNextButton.addEventListener('click', function() {
    if (currentScreenshots.length === 0) return;
    
    if (currentScreenshotIndex < currentScreenshots.length - 1) {
    showScreenshot(currentScreenshotIndex + 1);
    }
    else {
        showScreenshot(0);
    }
})
gamePagePrevButton.addEventListener('click', function() {
    if (currentScreenshots.length === 0) return;
    
    if (currentScreenshotIndex > 0) {
    showScreenshot(currentScreenshotIndex - 1);
    }
    else {
        showScreenshot(currentScreenshots.length - 1);
    }
})

function showScreenshot(index) {
    let allThumbnails = gamePageThumbnails.querySelectorAll('.game__thumbnail');
    currentScreenshotIndex = index;

    gamePageImage.src = currentScreenshots[index];

    allThumbnails.forEach(function(item) {
    item.classList.remove('is-active')
    item.setAttribute('aria-pressed', 'false')
})
    allThumbnails[index].classList.add('is-active')
    allThumbnails[index].setAttribute('aria-pressed', 'true')
}

input.addEventListener('keydown', function(event){
        if(event.key === 'Escape'){
        cancelPendingSearch()
        store.setState({
            catalogQuery: {
                ...store.getState().catalogQuery,
                page: 1,
                query: ''
            }
        });
        input.value = '';
        searchGames();
        return
}
})

input.addEventListener('input', function(){
    requestVersion += 1
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: 1,
            query: input.value
        }
    });
    updateUrl(store.getState().catalogQuery)

    if(searchController) {
        searchController.abort()
    }

    showGamesLoading()
    debouncedSearch()
})

form.addEventListener('submit', function(event){
    event.preventDefault()
})

genresSelect.addEventListener('change', function() {
    cancelPendingSearch()
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: 1,
            genre: genresSelect.value
        }
    });
  
    searchGames();
})

platformsSelect.addEventListener('change', function() {
    cancelPendingSearch()
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: 1,
            platform: platformsSelect.value
        }
    });
    
    searchGames();
})

sortFilteredGames.addEventListener('change', function() {
    cancelPendingSearch()
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: 1,
            sort: sortFilteredGames.value
        }
    });
   
    searchGames();
})

resetButton.addEventListener('click', function(event) {
    cancelPendingSearch()
    store.setState({
        catalogQuery: {
            page: 1,
            query: '',
            genre: '',
            platform: '',
            sort: 'default'
        }
    });
    syncFormWithState(store.getState().catalogQuery);
    searchGames();
})

paginationNumbers.addEventListener('click', function(event) {
    
    if(store.getState().catalogView.status === 'loading') {
        return;
    }
    let currentButton = event.target.closest('button')
    if(!currentButton|| !paginationNumbers.contains(currentButton)) {
        return
    }

    let page = Number(currentButton.dataset.page);

    if(!Number.isSafeInteger(page) || page <= 0) {
        return;
    }

    cancelPendingSearch();
    store.setState({
        catalogQuery: {
            ...store.getState().catalogQuery,
            page: page,
        }
    });

    searchGames();
    currentButton.classList.add('pagination__button--active');
})

prevPageButtonArrow.addEventListener('click', function() {
    if(store.getState().catalogView.previous) {
        cancelPendingSearch()
        store.setState({
            catalogQuery: {
                ...store.getState().catalogQuery,
                page: store.getState().catalogQuery.page - 1
            }
        });

        searchGames()
        return
    }
})
nextPageButtonArrow.addEventListener('click', function() {
    if(store.getState().catalogView.next) {
        cancelPendingSearch()  
        store.setState({
            catalogQuery: {
                ...store.getState().catalogQuery,
                page: store.getState().catalogQuery.page + 1
            }
        });

        searchGames()
        return
    }
})

gameReconnectButton.addEventListener('click', function() {
    let state = store.getState()
    let id = state.gameView.gameId

    loadGameDetails(id)
})

function handleSliderMediaChange() {
    updateSliderCardClasses();

    if (sliderMedia.matches) {
        sliderInit();
    } else {
        sliderDestroy();
    }
}

function sliderDestroy() {
    if (!isSliderInitialized) {
        return;
    }

    track.removeEventListener('transitionend', handleSliderTransitionEnd);
    next.removeEventListener('click', handleNextClick);
    prev.removeEventListener('click', handlePrevClick);

    const clones = track.querySelectorAll('.game-card--clone');

    for (let i = 0; i < clones.length; i++) {
        clones[i].remove();
    }

    for (let i = 0; i < trackCards.length; i++) {
        trackCards[i].classList.remove('is-active');
    }

    track.style.removeProperty('transform');
    track.classList.remove('is-jumping');

    allCards = null;
    index = 2;
    isAnimating = false;
    isSliderInitialized = false;
}

function handleSliderTransitionEnd(event) {
    if (event.target !== track || event.propertyName !== 'transform') {
        return;
    }

    if (index === 6) {
        index = 2;
        updateSlider(false);
    }

    if (index === 1) {
        index = 5;
        updateSlider(false);
    }

    updateSliderCardFocus()
    isAnimating = false;
}

function handleNextClick() {
    if (isAnimating) {
        return;
    }

    isAnimating = true;
    index++;
    updateSlider();
}

function handlePrevClick() {
    if (isAnimating) {
        return;
    }

    isAnimating = true;
    index--;
    updateSlider();
}

function updateSliderCardFocus() {
    const sliderRect = slider.getBoundingClientRect();

    trackCards.forEach(function(card) {
        const cardRect = card.getBoundingClientRect();

        const isVisible =
            cardRect.left < sliderRect.right &&
            cardRect.right > sliderRect.left;

        card.inert = !isVisible;
    });
}

function debounceQueryChange() {
    searchGames()
}

function apiAutoConnect() {
    let apiKey = localStorage.getItem('igroteka:rawg-key')
    store.setState({
        apiKey: apiKey 
    })
}

function deleteApiKey() {
    localStorage.removeItem('igroteka:rawg-key');
    store.setState({
        apiKey: null,
        authStatus: 'disconnected',
        authError: null,
        dictionariesStatus: 'idle',
        dictionaries: {
            genres: [],
            platforms: []
        }
    })
    cancelPendingSearch();
    if(apiController) {
        apiController.abort();
        apiController = null;
    }
    if(searchController) {
        searchController.abort();
        searchController = null;
    }

    apiPassword.value = '';

    store.setState({
        catalogView: {
            status: 'disconnected',
            games: [],
            count: 0,
            next: null,
            previous: null,
            error: null,
            errorType: null
        }
    });
}

function cancelPendingSearch() {
    debouncedSearch.cancel();
    requestVersion += 1
}

async function connectToApi(apiKey) {
    if(apiController) {
        apiController.abort()
    }
    apiController = new AbortController();
    let signal = apiController.signal
    store.setState({
        catalogView: {
            ...store.getState().catalogView,
            status: 'loading',
        },
            authStatus: 'connecting',
            authError: null
    });
    try {
       store.setState({
            dictionariesStatus: 'loading'
        });
        let results = await loadDictionaries(apiKey, signal)
        let dictionaries = results
        store.setState({
            dictionaries: {
                genres: dictionaries.genres,
                platforms: dictionaries.platforms
            },
            dictionariesStatus: 'success'
        })

        let storeDictionaries = store.getState().dictionaries
        let sortedGenres = getSortedGenresOrPlatforms(storeDictionaries.genres)
        let sortedPlatforms = getSortedGenresOrPlatforms(storeDictionaries.platforms)

        genresSelect.querySelectorAll('option:not(:first-child)').forEach(function(option) {
            option.remove();
        });

        platformsSelect.querySelectorAll('option:not(:first-child)').forEach(function(option) {
            option.remove();
        });
        initializeCatalog(sortedGenres, sortedPlatforms)

        let genreNames = sortedGenres.map(function(genre) {
            return genre.name
        });
        
        let platformNames = sortedPlatforms.map(function(platform) {
            return platform.name
        });

        const urlParams = getUrlParams()
        let catalogQuery  = paramsToState(genreNames, platformNames, urlParams) // Восстанавливаем состояние из URL
        store.setState({
            catalogQuery: catalogQuery
        });
        syncFormWithState(store.getState().catalogQuery) // Синхронизирует поля формы с состоянием приложения
        updateUrl(store.getState().catalogQuery)


        store.setState({
            authStatus: 'connected',
            authError: null
        });
        searchGames()

        apiPassword.value = ''
    }
    catch(error) {
        if(error.name === 'AbortError') {
            return;
        }

        console.error(error);

        store.setState({
            catalogView: {
                ...store.getState().catalogView,
                error: error,
                status: 'error'
            },
            authStatus: 'error',
            authError: error,
            dictionariesStatus: 'error'
        });

        if(error.status === 401 || error.status === 403) {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    errorType: 'wrong-key'
                },
            });
        } else {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    errorType: 'timeout'
                },
            });
        }

    }
    finally {
    }
}

async function searchGames() {
    let currentVersion = requestVersion;
    let currentState = {...store.getState().catalogQuery};   
    updateUrl(store.getState().catalogQuery);
    if(searchController) {
        searchController.abort()
    }
    let controller = new AbortController();
    searchController = controller

    showGamesLoading()

    try {
        let apiKey = store.getState().apiKey
        let dictionariesStore = store.getState().dictionaries
        let url = createGameUrl(currentState, apiKey, dictionariesStore.genres, dictionariesStore.platforms)
        let data = await fetchData(url, controller.signal)
        data = validatePaginatedResponse(data);
        console.log('RAWG RESULTS:', data.results.slice(0, 10).map(function(game) {
            return game.name;
        }));

        if(searchController !== controller) {
            return
        }
        if(currentVersion !== requestVersion) {
            return;
        }
        store.setState({
            catalogView: {
                ...store.getState().catalogView,
                    games: data.results.map(function(rawGame) {
                        return normalizeGame(rawGame)
                    }),
                    count: data.count,
                    next: data.next,
                    previous: data.previous
                }
        });

        if(data.count === 0 && data.results.length === 0) {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    status: 'empty',
                    error: null,
                    errorType: null
                }
            });
        }
        else if(data.count > 0 && data.results.length === 0) {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    status: 'page-empty',
                    error: null,
                    errorType: 'page-empty'
                }
            });
        }
        else {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    status: 'success',
                    error: null,
                    errorType: null
                }
            });
        }
        
        }
    catch(error) {
        if(searchController !== controller) {
        return;
        }
        if(currentVersion !== requestVersion) {
            return;
        }
        if(error.name === 'AbortError') {
            return
        }

        store.setState({
            catalogView: {
                ...store.getState().catalogView,
                error: error,
                status: 'error'
            }
        });

        if(error.status === 401 || error.status === 403) {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    errorType: 'wrong-key'
                }
            });
        } else {
            store.setState({
                catalogView: {
                    ...store.getState().catalogView,
                    errorType: 'timeout'
                }
            });
        }

        console.error(error);
        }
}

function initializeCatalog(sortedGenres, sortedPlatforms) {

    renderPlatformsOrGenresOptions(sortedGenres, genresSelect);
    renderPlatformsOrGenresOptions(sortedPlatforms, platformsSelect);

}

async function loadDictionaries(apiKey, signal) {
    let dictionaries = getLocalDictionaries();
    if(dictionaries) {
        let rawgGenres = dictionaries.genres
        let rawgPlatforms = dictionaries.platforms

        return {
            genres: rawgGenres,
            platforms: rawgPlatforms
        }
    }

    let results = await Promise.all([
        fetchDictionary('genres', apiKey, signal),
        fetchDictionary('platforms', apiKey, signal)
    ]);

    let dictionariesStore = {
        genres: results[0],
        platforms: results[1]
    };
    saveDictionaries(dictionariesStore.genres, dictionariesStore.platforms)

    return dictionariesStore
}

async function fetchData(url, signal) {
    let response = await fetch(url, { signal: signal });

    if(!response.ok) {
        let error = new Error('HTTP error:' + response.status)
        error.status = response.status
        throw error
    }
    
    let data = await response.json()
    return data
}

async function fetchDictionary(dictionary, apiKey, signal) {
    let url = new URL(API_BASE_URL + dictionary);
    url.searchParams.set('key', apiKey)

    let rawgDictionary = [];
    let page = 1
    let next = true 

    while(next) {
        url.searchParams.set('page', page)
        let data = await fetchData(url, signal)
        data = validatePaginatedResponse(data)
        page++

        rawgDictionary.push(...data.results)

        if(data.next === null) {
            next = false
        }
    }

    return rawgDictionary 
}

async function fetchDetails(id, signal) {
    let apiKey = store.getState().apiKey

    let url = new URL(API_BASE_URL + 'games/' + id)
    url.searchParams.set('key', apiKey)

    let data = await fetchData(url, signal)
    return normalizeGameDetails(data)
}

async function fetchGameScreenshots(id, signal) {
    let apiKey = store.getState().apiKey

    let url = new URL(API_BASE_URL + 'games/' + id + '/screenshots')
    url.searchParams.set('key', apiKey)

    let data = await fetchData(url, signal)
    return data.results.map(function(img) {
        return img.image
    })
}

async function loadGameDetails(id) {
    gameRequestVersion++
    let requestVersion = gameRequestVersion
    if(gameController) {
        gameController.abort()
    }
    
    store.setState({
        gameView: {
            status: 'loading',
            gameId: id,
            game: null,
            error: null,
            screenshots: []
        }
    })
    gameController = new AbortController()
    let signal = gameController.signal
    try{
        let [game, screenshots] = await Promise.all([
            fetchDetails(id, signal),
            fetchGameScreenshots(id, signal)
        ]);
        if(requestVersion !== gameRequestVersion) {
            return
        }
        store.setState({
            gameView: {
                status: 'success',
                gameId: id,
                game: game,
                error: null,
                screenshots: screenshots
            }
        })
    }
    catch(error) {
        if(requestVersion !== gameRequestVersion) {
            return
        }
        else if(error.name === 'AbortError') {
            return
        }
        else if(error.status === 404) {
            store.setState({
                gameView: {
                    status: 'not-found',
                    error: null,
                    game: null,
                    screenshots: []
                }
            })
        }
        else {
            store.setState({
                gameView: {
                    status: 'error',
                    gameId: id,
                    game: null,
                    error: error,
                    screenshots: []
                }
            })
        }
    }
}

function renderGameContent(game){
    gamePageTitle.textContent = game.name
    gamePageRating.textContent = `RAWG ★ ${game.rating} / 5`
    gamePageMainDescription.textContent = game.description
    if (game.released) {
        gamePageReleased.textContent = game.released.split('-').reverse().join('.')
    } else {
        gamePageReleased.textContent = 'Дата неизвестна'
    }    
    gamePageDeveloper.textContent = game.developers.join(', ')
    gamePagePublisher.textContent = game.publishers.join(', ')
    renderBadges(gamePageGenresList, game.genres)
    renderBadges(gamePagePlatformsList, game.platforms)
    if(game.website) {
    gamePageButton.href = game.website;
    gamePageButton.classList.remove('is-hidden');
    }
    else {
        gamePageButton.removeAttribute('href');
        gamePageButton.classList.add('is-hidden');
    }

    if(game.metacritic !== null && game.metacritic !== undefined) {
    gamePageMetacritic.textContent = `Metacritic ${game.metacritic}`;
    gamePageMetacritic.classList.remove('is-hidden');
    }
    else {
        gamePageMetacritic.classList.add('is-hidden');
    }
}

function updateDocumentTitle(route) {
    switch(route.name) {
        case 'catalog':
            document.title = 'Игротека — Каталог игр';
            break;

        case 'game':
            let game = store.getState().gameView.game;

            document.title = game
                ? `${game.name} — Игротека`
                : 'Загрузка игры — Игротека';
            break;

        case 'not-found':
            document.title = 'Страница не найдена — Игротека';
            break;
    }
}

function renderBadges(container, items) {
    let fragment = document.createDocumentFragment()
    for(let item of items) {
        let badge = document.createElement('span')
        badge.className = 'badge__content-item'
        badge.textContent = item

        fragment.append(badge)
    }
    container.replaceChildren(fragment)
}

function cancelGameDetails() {
    gameRequestVersion++

    if(gameController) {
        gameController.abort()
    }

    gameController = null

}

//Блок 4. Операции с интерфейсом и браузером

function sliderInit() {
    if (isSliderInitialized) {
        return;
    }

    createSliderClones();

    allCards = track.querySelectorAll('.game-card');

    index = 2;
    isAnimating = false;

    updateSlider(false);

    track.addEventListener('transitionend', handleSliderTransitionEnd);
    next.addEventListener('click', handleNextClick);
    prev.addEventListener('click', handlePrevClick);

    isSliderInitialized = true;
    updateSliderCardFocus();
}

function updateSlider(animate) {
    const cardWidth = trackCards[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).gap)
    let offset = index * (cardWidth + gap)
    const sliderCenter = slider.clientWidth / 2;
    const cardCenter = offset + cardWidth / 2;
    let position = sliderCenter - cardCenter

    if(animate === false) {
        track.classList.add('is-jumping')
    }

    for (let i = 0; i < allCards.length; i++) {
        allCards[i].classList.remove('is-active');
    }
    
    allCards[index].classList.add('is-active')

    track.style.transform = `translateX(${position}px)`;

    if (animate === false) {
        track.offsetWidth;
        track.classList.remove('is-jumping');
    }  
}

function createSliderClones() {
    const cloneMiami = trackCards[trackCards.length - 1].cloneNode(true);
    const cloneRing = trackCards[0].cloneNode(true);
    const cloneWitcher = trackCards[2].cloneNode(true);
    const cloneCyberPunk = trackCards[1].cloneNode(true);

    cloneMiami.classList.add('game-card--clone');
    cloneRing.classList.add('game-card--clone');
    cloneWitcher.classList.add('game-card--clone');
    cloneCyberPunk.classList.add('game-card--clone');

    track.prepend(cloneMiami)
    track.appendChild(cloneRing)
    track.prepend(cloneWitcher)
    track.appendChild(cloneCyberPunk)
    
    cloneMiami.setAttribute('aria-hidden', 'true')
    cloneRing.setAttribute('aria-hidden', 'true')
    cloneWitcher.setAttribute('aria-hidden', 'true')
    cloneCyberPunk.setAttribute('aria-hidden', 'true')

    cloneMiami.inert = true;
    cloneRing.inert = true;
    cloneWitcher.inert = true;
    cloneCyberPunk.inert = true;
}

function updateSliderCardClasses() {
    for (let i = 0; i < trackCards.length; i++) {
        const card = trackCards[i];

        if (sliderMedia.matches) {
            card.classList.add('game-card--featured');
            card.classList.add('game-card--slider');
        } else {
            card.classList.remove('game-card--featured');
            card.classList.remove('game-card--slider');

            if (i === 0) {
                card.classList.add('game-card--featured');
            } else {
                card.classList.add('game-card--slider');
            }
        }
    }
}

function renderGamesState() {
    renderPagination()
    prevPageButtonArrow.disabled = !store.getState().catalogView.previous;
    nextPageButtonArrow.disabled = !store.getState().catalogView.next;

    pageEmptyWrapper.classList.add('is-hidden');
    catalogLoading.classList.add('is-hidden')
    catalogState.classList.add('is-hidden')
    gamesCount.classList.add('is-hidden')
    pagesCount.classList.add('is-hidden')
    let totalPages = Math.ceil(store.getState().catalogView.count / 20);
    timeoutWrapper.classList.add('is-hidden')
    wrongKeyWrapper.classList.add('is-hidden')
    noMatchesWrapper.classList.add('is-hidden')
    apiDisconnectedWrapper.classList.add('is-hidden')
    catalog.classList.add('is-hidden')
    showApiMessage('hide');
    apiPassword.classList.remove('wrong__password');

    let shownGames = (store.getState().catalogQuery.page - 1) * 20 + store.getState().catalogView.games.length;

    switch(store.getState().catalogView.status) {
        case 'loading':
            form.inert = false
            catalogLoading.classList.remove('is-hidden')
            break;

        case 'success' :
            form.inert = false
            catalog.innerHTML = renderCatalog(store.getState().catalogView.games)
            gamesCount.textContent = `показанно ${shownGames} из ${store.getState().catalogView.count}`
            gamesCount.classList.remove('is-hidden')
            pagesCount.textContent = `страница ${store.getState().catalogQuery.page} из ${totalPages}`
            pagesCount.classList.remove('is-hidden')
            catalog.classList.remove('is-hidden')
            showApiMessage('approw')
            break;
        

        case 'empty' :
            form.inert = false
            noMatchesText.textContent = "«" + store.getState().catalogQuery.query + "»"
            gamesCount.classList.remove('is-hidden')
            catalogState.classList.remove('is-hidden')
            noMatchesWrapper.classList.remove('is-hidden')
            break;  
            
        case 'page-empty':
            form.inert = false;
            gamesCount.classList.remove('is-hidden')
            catalogState.classList.remove('is-hidden')
            pageEmptyWrapper.classList.remove('is-hidden');
            break;
        
        case 'error' :
            if(store.getState().catalogView.errorType === 'timeout') {
                form.inert = false
                        if(store.getState().catalogView.error.status === 429) {
                            timeoutTextLabel.textContent = 'Превышен лимит запросов к RAWG API'
                            timeoutTextDescription.textContent = 'Сервер временно ограничил количество запросов. Подождите немного и повторите попытку позже.'
                            timeoutHttpStatus.textContent = 'HTTP 429 · Too Many Requests'
                        }
                        else if(store.getState().catalogView.error.status === 500) {
                            timeoutTextLabel.textContent = 'Не удалось получить список игр'
                            timeoutTextDescription.textContent = 'На стороне RAWG API произошла внутренняя ошибка. Попробуйте повторить запрос через некоторое время.'
                            timeoutHttpStatus.textContent = 'HTTP 500 · Internal Server Error'
                        }
                        else if(store.getState().catalogView.error.status === 503) {
                            timeoutTextLabel.textContent = 'RAWG API временно недоступен'
                            timeoutTextDescription.textContent = 'Сервер временно не может обработать запрос. Подождите немного и попробуйте загрузить каталог снова.'
                            timeoutHttpStatus.textContent = 'HTTP 503 · Service Unavailable'
                        }
                        else if(store.getState().catalogView.error instanceof TypeError) {
                            timeoutTextLabel.textContent = 'Не удалось связаться с RAWG API'
                            timeoutTextDescription.textContent = 'Проверьте подключение к интернету и попробуйте загрузить каталог повторно. Возможно, соединение с сервером было прервано.'
                            timeoutHttpStatus.textContent = 'Ошибка соединения'
                        }
                        else if(store.getState().catalogView.error instanceof SyntaxError) {
                            timeoutTextLabel.textContent = 'Не удалось обработать ответ сервера'
                            timeoutTextDescription.textContent = 'RAWG API вернул данные в неожиданном формате. Попробуйте повторить запрос позже.'
                            timeoutHttpStatus.textContent = 'Invalid Response'
                        }
                        else {
                            timeoutTextLabel.textContent = 'Не удалось получить список игр'
                            timeoutTextDescription.textContent = 'Сервер вернул ошибку при обработке запроса. Попробуйте повторить попытку позже.'
                            timeoutHttpStatus.textContent = 'Unexpected Error'
                        }
                catalogState.classList.remove('is-hidden')
                timeoutWrapper.classList.remove('is-hidden')
            }
            else if(store.getState().catalogView.errorType === 'wrong-key') {
                form.inert = false
                if(store.getState().catalogView.error.status === 401) {
                    wrongKeyTextLabel.textContent = 'Для загрузки каталога требуется активный API-ключ RAWG'
                    wrongKeyTextDescription.textContent = 'Сервер отклонил предоставленный API-ключ. Проверьте правильность токена и укажите действующий ключ в форме подключения выше.'
                    wrongKeyHttpStatus.textContent = 'HTTP 401 · Unauthorized'
                }
                else if(store.getState().catalogView.error.status === 403) {
                    wrongKeyTextLabel.textContent = 'Сервер запретил доступ к каталогу'
                    wrongKeyTextDescription.textContent = 'Запрос отклонён сервером. Проверьте доступность API-ключа и его разрешения, затем попробуйте подключиться снова.'
                    wrongKeyHttpStatus.textContent = 'HTTP 403 · Forbidden'
                }
                catalogState.classList.remove('is-hidden')
                wrongKeyWrapper.classList.remove('is-hidden')
                apiPassword.classList.add('wrong__password');
                showApiMessage('decline');
            }
            break;
        case 'disconnected':
            form.inert = true
            catalogState.classList.remove('is-hidden');
            apiDisconnectedWrapper.classList.remove('is-hidden');
            showApiMessage('disconnected')
            break;
    }
}

function renderGameScreenshots(screenshots) {
    let images = screenshots.length > 0
        ? screenshots
        : [store.getState().gameView.game.background_image];
    let safeImages = images.map(getSafeImageUrl).filter(Boolean)
    currentScreenshots = safeImages;
    currentScreenshotIndex = 0;
    let fragment = document.createDocumentFragment()

    safeImages.forEach(function (image, index) {
        let button = document.createElement('button')
        button.className = index === 0
            ? 'game__thumbnail is-active'
            : 'game__thumbnail'

        button.type = 'button'
        button.setAttribute('aria-pressed', index === 0 ? 'true' : 'false')
        button.setAttribute('aria-label', `Показать изображение ${index + 1}`)

        let img = document.createElement('img')
        img.src = image
        img.alt = 'Скриншот'

        button.append(img)
        fragment.append(button)
    })
    gamePageThumbnails.replaceChildren(fragment)
    let hasImages = safeImages.length > 0
    gamePageThumbnails.hidden = !hasImages
    gamePagePrevButton.hidden = !hasImages
    gamePageNextButton.hidden = !hasImages


    if (safeImages.length > 0) {
        gamePageImage.src = safeImages[0]
    } else {
        gamePageImage.src = resolveAssetUrl('styles/assets/covers/src/no-image.png')
    }
}

function renderPagination() {
    let totalPages = Math.ceil(store.getState().catalogView.count / 20);
    let paginationHtml = '';
    let currentPage = store.getState().catalogQuery.page;
    let nextPage = Math.min(totalPages, currentPage + 1);
    let previousPage = Math.max(1, currentPage - 1);

    if(totalPages < 2 || store.getState().catalogView.status !== 'success') {
        paginationContainer.classList.add('is-hidden');
        paginationNumbers.innerHTML = '';
        return;
    }

    if(totalPages <= 3) {
        for(let page = 1; page <= totalPages; page++) {
            paginationHtml += renderPageButton(page, currentPage);
        }
    }
    else {
        if(currentPage === 1) {      
            paginationHtml += renderPageButton(currentPage, currentPage);
            paginationHtml += renderPageButton(nextPage, currentPage);
            paginationHtml += renderPageButton(nextPage + 1, currentPage);
            if(nextPage + 2 < totalPages) {
                paginationHtml += '<span class="pagination__ellipsis">...</span>';
            }
            paginationHtml += renderPageButton(totalPages, currentPage);
        }
        else if(currentPage === totalPages) {
            paginationHtml += renderPageButton(1, currentPage);
            if(previousPage - 1 > 2) {
                paginationHtml += '<span class="pagination__ellipsis">...</span>';
            }
            paginationHtml += renderPageButton(previousPage - 1, currentPage);
            paginationHtml += renderPageButton(previousPage, currentPage);
            paginationHtml += renderPageButton(totalPages, currentPage);
        }
        else {
            paginationHtml += renderPageButton(1, currentPage);

            if(previousPage > 2) {
                paginationHtml += '<span class="pagination__ellipsis">...</span>';
            }

            if(previousPage > 1) {
                paginationHtml += renderPageButton(previousPage, currentPage);
            }

            paginationHtml += renderPageButton(currentPage, currentPage);

            if(nextPage < totalPages) {
                paginationHtml += renderPageButton(nextPage, currentPage);
            }

            if(nextPage < totalPages - 1) {
                paginationHtml += '<span class="pagination__ellipsis">...</span>';
            }

            paginationHtml += renderPageButton(totalPages, currentPage);
        }
    }

    paginationNumbers.innerHTML = paginationHtml;
    paginationContainer.classList.remove('is-hidden');
}

function renderPageButton(page, currentPage) {
    let isActive = page === currentPage;

    return `<button class="pagination__button${isActive ? ' pagination__button--active' : ''}"
                data-page="${page}"
                ${isActive ? 'disabled aria-current="page"' : ''}
                type="button">${page}</button>`;
}

function renderCover(game) {
    let safeImageUrl = getSafeImageUrl(game.background_image);

    return `
        <div class="game-card__cover">
            ${safeImageUrl
                ? `<img 
                    src="${escapeHTML(safeImageUrl)}"
                    alt="Обложка игры ${escapeHTML(game.name)}"
                    class="game-card__image">`
                : `<div class="game-card__no-image">Нет обложки</div>`
            }
            <span class="game-card__rating-badge">
                ${escapeHTML(formatRating(game.rating))}
            </span>
        </div>
    `;
}

function renderCard(game) {

    return `
            <a class="game-card__link" href="${router.buildHref('game', {id: game.id})}">
                <article class="game-card game-card--catalog" data-id="${game.id}">
                    ${renderCover(game)}
                    <div class="game-card__content">
                        <h3 class="game-card__title">${escapeHTML(game.name)}</h3>
                        <div class="game-card__meta">
                            <span class="game-card__released">${escapeHTML(formatYear(game.released))}</span>
                            <span class="game-card__genre">${escapeHTML(getGenresOrPlatforms(game.genres))}</span>
                            <span class="game-card__platform">${escapeHTML(getGenresOrPlatforms(game.platforms))}</span>
                        </div>
                    </div>
                </article>
            </a>
            `;
};

function renderCatalog(games) {
    if (games.length === 0) {
        return `
           <p class="games__grid__empty">По запросу ${escapeHTML(input.value)} ничего не найдено</p>
        `;
    }

    let html = '';

    for (let i = 0; i < games.length; i++) {
        html += renderCard(games[i]);
    }

    return html;
}

function renderPlatformsOrGenresOptions(property, select) {
    for(let i = 0; i<property.length; i++){
        const platformName = document.createElement('option')
        platformName.value = property[i].name
        platformName.classList.add('filter-form__option')
        platformName.textContent = property[i].name
        select.append(platformName)
    }
}

function syncFormWithState(state) {
    platformsSelect.value = state.platform 
    genresSelect.value = state.genre 
    input.value = state.query
    sortFilteredGames.value = state.sort
}

function showApiMessage(type) {
        apiApprowMessage.classList.remove('is-visible')
        apiDeclineMessage.classList.remove('is-visible')
        apiDisconnectedMessage.classList.remove('is-visible')   
        apiStorageErrorMessage.classList.remove('is-visible')

    if(type === 'approw') {
        apiApprowMessage.classList.add('is-visible')
    }
    else if(type === 'decline') {
        apiDeclineMessage.classList.add('is-visible')
    }
    else if(type === 'disconnected') {
        apiDisconnectedMessage.classList.add('is-visible')
    }
    else if(type === 'storage-error') {
        apiStorageErrorMessage.classList.add('is-visible')
    }
}

function getAndSaveApiKey() {
    let newApiKey = apiPassword.value.trim()
    if(!newApiKey){
        return null
    }
    localStorage.setItem('igroteka:rawg-key', newApiKey)
    store.setState({
        apiKey: newApiKey
    });
    return newApiKey
}

function saveDictionaries(genres, platforms) {
    let savedPlatforms = platforms.map(function(platform) {
        return {
            id: platform.id,
            name: platform.name
        }
    })

    let savedGenres = genres.map(function(genre) {
        return {
            id: genre.id,
            name: genre.name
        }
    })

    let dictionaries = {
        platforms: savedPlatforms,
        genres: savedGenres,
        savedAt: Date.now()
    }
    try {
        localStorage.setItem('igroteka:rawg-dictionaries' ,JSON.stringify(dictionaries))
    }
    catch {
        console.warn('Ошибка сохранения справочников')
        showApiMessage('storage-error');
    }
}

function getLocalDictionaries() {
    let dictionaries = localStorage.getItem('igroteka:rawg-dictionaries')

    if(!dictionaries) {
        return null
    }

    try {
        dictionaries = JSON.parse(dictionaries)
    }
    catch {
        return null
    }

    if(isValidateDictionaries(dictionaries)) {
        return dictionaries
    }
    else {
        return null
    }
}

function getUrlParams() {
    const currentUrl = new URL(location.href);
    const params = currentUrl.searchParams;

    return params
}

function createUrlFromState(state, url) {
    const newUrl = new URL(url);
    const params = newUrl.searchParams;
    const paramsObject = stateToParams(state);
    const keys = Object.keys(paramsObject);

    const catalogParams = ['q', 'genre', 'platform', 'sort', 'page'];

    for (let i = 0; i < catalogParams.length; i++) {
        params.delete(catalogParams[i]);
    }

    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const value = paramsObject[key];

        if (value === undefined || value === null || value === '') {
            continue;
        }
        params.set(key, value);
    }

    return newUrl;
}

function updateUrl(state) {
    const newUrl = createUrlFromState(state, location.href);

    history.replaceState(null, '', newUrl);

    const catalogUrl = location.pathname + location.search;

    store.setState({
        lastCatalogUrl: catalogUrl
    });

    updateGameBackLinks(catalogUrl);
}

//Блок 5. Чистая прикладная логика

function normalizeGame(rawGame) {
    let normalizedGame = {

    }
    normalizedGame.id = rawGame.id
    normalizedGame.name = rawGame.name
    normalizedGame.released = rawGame.released
    normalizedGame.background_image = rawGame.background_image
    normalizedGame.rating = rawGame.rating

    let rawGameGenres = rawGame.genres ?? []
        normalizedGame.genres = rawGameGenres.map(function(genre) {
            return genre.name
        })
    
    let rawGamePlatforms = rawGame.platforms ?? []
        normalizedGame.platforms = rawGamePlatforms.map(function(platform) {
            if (!platform.platform) {
                throw new Error('Некорректная платформа');
            }
            return platform.platform.name
        })

    return normalizedGame
}

function normalizeGameDetails(rawGame) {
    let normalizedGameDetails = {

    }
    normalizedGameDetails.id = rawGame.id
    normalizedGameDetails.name = rawGame.name
    normalizedGameDetails.released = rawGame.released
    normalizedGameDetails.background_image = getSafeImageUrl(rawGame.background_image)
    normalizedGameDetails.rating = rawGame.rating
    if(typeof rawGame.metacritic !== 'number') {
        normalizedGameDetails.metacritic = null
    }
    else {
        normalizedGameDetails.metacritic = rawGame.metacritic
    }
    let rawGameGenres = rawGame.genres ?? []
    normalizedGameDetails.genres = rawGameGenres.map(function(genre) {
    return genre.name
    })
    
    let rawGamePlatforms = rawGame.platforms ?? []
    normalizedGameDetails.platforms = rawGamePlatforms
    .filter(function(platform) {
        return platform.platform && platform.platform.name
    })
    .map(function(platform) {
        return platform.platform.name
    })

    let rawGameDevelopers = rawGame.developers ?? []
    normalizedGameDetails.developers = rawGameDevelopers.map(function(developer) {
        return developer.name
    })

    let rawGamePublishers = rawGame.publishers ?? []
    normalizedGameDetails.publishers = rawGamePublishers.map(function(publisher) {
        return publisher.name
    })


    normalizedGameDetails.description = 
    typeof rawGame.description_raw === 'string'
        ? rawGame.description_raw.trim()
        : 'Описание отсутствует';

    normalizedGameDetails.website = safeWebsiteUrl(rawGame.website)

    return normalizedGameDetails
}

function isValidGameId(id) {
    if(/^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))) {
        return true
    }
    else {

        return false
    }
}

function showGamesLoading() {
    store.setState({
        catalogView: {
            status: 'loading',
            games: [],
            count: 0,
            next: null,
            previous: null,
            error: null,
            errorType: null
        }
    });

}

function createGameUrl(state, apiKey, genres, platforms) {
    let url = new URL(API_BASE_URL + 'games')
    url.searchParams.set('key', apiKey)

    if(state.query.trim() !== '') {
        url.searchParams.set('search', state.query.trim())
        url.searchParams.set('search_exact', 'true')
    }
    if(state.genre !== '') {
        let currentGenresObject = genres.find(function(genre) {
            return genre.name === state.genre
        })
        if(currentGenresObject) {
            url.searchParams.set('genres', currentGenresObject.id)
        }
    }
    if(state.platform !== '') {
        let currentPlatformsObject = platforms.find(function(platform) {
            return platform.name === state.platform
        })
        if(currentPlatformsObject) {
            url.searchParams.set('platforms', currentPlatformsObject.id)
        }
    }
    if(state.sort === 'default') {
        url.searchParams.set('ordering', '-added')
    }
    else if(state.sort === 'rating-desc') {
        url.searchParams.set('ordering', '-rating')
    }
    else if(state.sort === 'released-desc') {
        url.searchParams.set('ordering', '-released')
    }
    else if(state.sort === 'name-asc') {
        url.searchParams.set('ordering', 'name')
    }
    if(state.page !== 1) {
        url.searchParams.set('page', state.page)
    }
    url.searchParams.set('page_size', '20')
    return url
}

function validatePaginatedResponse(data) {
    if(!data || typeof data !== 'object') {
        throw new Error('Некорректный формат данных')
    }
    
    let validDataResult = Array.isArray(data.results)
    let validDataCount = Number.isInteger(data.count) && data.count >= 0
    let validDataNext = typeof data.next === 'string' || data.next === null
    let validDataPrevious = typeof data.previous === 'string' || data.previous === null
    
    if(validDataResult && validDataCount && validDataNext && validDataPrevious) {
        return data
    }
    else {
        throw new Error('Структура полученных данных поврежденна')
    }
}

function isValidateDictionaries(dictionaries) {
    if(!dictionaries || typeof dictionaries !== 'object') {
        return null
    }
        let genresValidate = Array.isArray(dictionaries.genres) && dictionaries.genres.every(function(genre) {
            return typeof genre.name === 'string' && genre.name.trim() !== '' && Number.isFinite(genre.id)
        })
        let platformsValidate = Array.isArray(dictionaries.platforms) && dictionaries.platforms.every(function(platform) {
            return typeof platform.name === 'string' && platform.name.trim() !== '' && Number.isFinite(platform.id)
        })
        let savedAt = dictionaries.savedAt
        let cacheAge = Date.now() - savedAt
        let timeValidate = Number.isFinite(savedAt) && Number.isFinite(cacheAge) && cacheAge >= 0 && cacheAge <= 24*60*60*1000

        if(!genresValidate || !platformsValidate || !timeValidate) {
            return null 
        }
        else {
            return true
        }
}

function paramsToState(genres, platforms, urlParams) {
    let paramsGenre = urlParams.get('genre');
    let paramsQuery = urlParams.get('q');
    let paramsPlatform = urlParams.get('platform');
    let paramsSort = urlParams.get('sort');
    let paramsPage = urlParams.get('page');

    let pageNumber = Number(paramsPage);
    let hasInvalidFilters = false;

    let newState = {
        query: '',
        genre: '',
        platform: '',
        sort: 'default',
        page: 1
    };

    for(let i = 0; i < genres.length; i++) {
        if(paramsGenre === genres[i]) {
            newState.genre = genres[i];
            break;
        }
    }

    if(paramsGenre && newState.genre === '') {
        hasInvalidFilters = true;
    }

    for(let i = 0; i < platforms.length; i++) {
        if(paramsPlatform === platforms[i]) {
            newState.platform = platforms[i];
            break;
        }
    }

    if(paramsPlatform && newState.platform === '') {
        hasInvalidFilters = true;
    }

    if(paramsQuery) {
        newState.query = paramsQuery;
    }

    if(paramsSort === 'rating-desc' ||
       paramsSort === 'released-desc' ||
       paramsSort === 'name-asc') {

        newState.sort = paramsSort;
    }
    else if(paramsSort && paramsSort !== 'default') {
        hasInvalidFilters = true;
    }

    if(
        paramsPage !== null &&
        /^[0-9]+$/.test(paramsPage) &&
        Number.isSafeInteger(pageNumber) &&
        pageNumber > 0
    ) {
        newState.page = pageNumber;
    }

    if(hasInvalidFilters) {
        newState.page = 1;
    }

    return newState;
}

function stateToParams(state) {
    let newUrl = {}
        if(state.query !== '') {
            newUrl.q = state.query
        }
        if(state.genre !== '') {
            newUrl.genre = state.genre
        }
        if(state.platform !== '') {
            newUrl.platform = state.platform
        }
        if(state.sort !== 'default') {
            newUrl.sort = state.sort
        }
        if(state.page !== undefined && state.page !== 1) {
            newUrl.page = state.page;
        }

    return newUrl
}

function getSortedGenresOrPlatforms(options) {
    let seenIds = new Set()
    let uniqueOptions = options.filter(function(option) {
        if(!seenIds.has(option.id)) {
            seenIds.add(option.id)
            return true;
        }
        return false
    })
    let sortedOptionArray = [...uniqueOptions ]
    sortedOptionArray.sort(function(a,b) {
        return a.name.localeCompare(b.name);
    })
    return sortedOptionArray
}

//Блок 6. Общие вспомогательные функции
function formatYear(released) {
    if(!released){
        return '';
    }
    else {
        const pieces = released.split('-');
        return pieces[0];
    }
}

function formatRating(rating) {
    if(rating === undefined || rating === null){
        return '';
    }
    else {
        const number = rating.toFixed(1);
        return number;
    }
}

function escapeHTML(text) {
    if(text === undefined || text === null){
        return '';
    }
    else {
        let result = text
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;');

        return result;
    }
}

function getGenresOrPlatforms(array) {
    if(array === undefined || array === null) {
        return '';
    }
    else{
        return array.join(' • ');
    }
}

function getSafeImageUrl(url) {
    if (!url) {
        return null;
    }

    try {
        let imageUrl = new URL(url);

        if (imageUrl.protocol !== 'https:') {
            return null;
        }

        return imageUrl.href;
    }
    catch(error) {
        return null;
    }
}

function safeWebsiteUrl(rawUrl) {
    if(typeof rawUrl !== 'string') {
        return null
    }
    else {
        try {
            let url = new URL(rawUrl)
            if (url.protocol !== 'https:' && url.protocol !== 'http:') {
                return null
            }
            else {
                return url.href
            }
        }
        catch {
            return null
        }
    }
}

function debounce(fn, ms) {
    let timer;
    let debounced = function(){
        clearTimeout(timer);
        timer = setTimeout(function (){
            fn()
        }, ms)
    }
    debounced.cancel = function () {
        clearTimeout(timer)
        timer = null;
    }
    return debounced
}
