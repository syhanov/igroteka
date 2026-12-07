
const testGenres = ['Action', 'Puzzle', 'Simulation'];
const testPlatforms = ['PC', 'PlayStation', 'Xbox'];

const ARRAY_FOR_TEST = [
  {
    "id": 3498,
    "name": "Grand Theft Auto V",
    "released": "2013-09-17",
    "background_image": "https://media.rawg.io/media/games/20a/20aa03a10cda45239fe22d035c0ebe64.jpg",
    "rating": 4,
    "genres": ['Rock & Roll'],
    "platforms": [
      "PlayStation 5",
      "Xbox Series S/X",
      "PlayStation 3",
      "PC",
      "PlayStation 4",
      "Xbox 360",
      "Xbox One",
      'PlayStation "Classic"'
    ]
  },
  {
    "id": 3328,
    "name": "The Witcher 3: Wild Hunt",
    "released": "2015-05-18",
    "background_image": "https://media.rawg.io/media/games/618/618c2031a07bbff6b4f611f10b6bcdbc.jpg",
    "rating": 4.64,
    "genres": [null],
    "platforms": [
      "PlayStation 5",
      "Xbox Series S/X",
      "macOS",
      "PlayStation 4",
      "Nintendo Switch",
      "PC",
      "Xbox One"
    ]
  },
  {
    "id": 4200,
    "name": "Portal 2",
    "released": "2011-04-18",
    "background_image": "https://media.rawg.io/media/games/2ba/2bac0e87cf45e5b508f227d281c9252a.jpg",
    "rating": 4.57,
    "genres": [
      "Shooter",
      "Puzzle"
    ],
    "platforms": [
      "PlayStation 3",
      "PC",
      "Xbox 360",
      "Linux",
      "macOS",
      "Xbox One"
    ]
  }
]
const ARRAY_FOR_TEST_ID = [
  {
    "id":  4200,
    "name": "The Witcher 3: Wild Hunt",
    "released": "2015-05-18",
    "background_image": "https://media.rawg.io/media/games/618/618c2031a07bbff6b4f611f10b6bcdbc.jpg",
    "rating": 4,
    "genres": [null],
    "platforms": [
      "PlayStation 5",
      "Xbox Series S/X",
      "macOS",
      "PlayStation 4",
      "Nintendo Switch",
      "PC",
      "Xbox One"
    ]
  },
  {
    "id": 3328,
    "name": "Portal 2",
    "released": "2011-04-18",
    "background_image": "https://media.rawg.io/media/games/2ba/2bac0e87cf45e5b508f227d281c9252a.jpg",
    "rating": 4,
    "genres": [
      "Shooter",
      "Puzzle"
    ],
    "platforms": [
      "PlayStation 3",
      "PC",
      "Xbox 360",
      "Linux",
      "macOS",
      "Xbox One"
    ]
  }
]

function assert(expected, actual, message) {
    if(JSON.stringify(expected) !== JSON.stringify(actual)) {
        throw new Error(`${message}`)
    }
    console.log('Тест пройден');
}

// Принимает дату в виде строки и возвращает год (первые четыре символа до дефиса).
// Если дата отсутствует (null, undefined или пустая строка), возвращает пустую строку.
function assertFormatYear() {
    assert('2020', formatYear('2020-12-24'), 'Проверка корректности работы formatYear с переданной датой 2020-12-24')
    assert('2025', formatYear('2025-12-24'), 'Проверка корректности работы formatYear с переданной датой 2025-12-24')
    assert('1995', formatYear('1995-12-24'), 'Проверка корректности работы formatYear с переданной датой 1995-12-24')
    assert('', formatYear(null), 'Проверка null в дате')
    assert('', formatYear(''), 'Проверка пустой даты')
    assert('', formatYear(undefined), 'Проверка пустой даты')
}

// Принимает числовой рейтинг и возвращает его в виде строки с одним знаком после запятой.
// Если рейтинг равен null или undefined, возвращает пустую строку.
function assertFormatRating() {
    assert('4.9', formatRating(4.9), 'Проверка корректности работы formatRating с переданным числом 4.9')
    assert('4.5', formatRating(4.49), 'Проверка корректности работы formatRating с переданным числом 4.49')
    assert('4.4', formatRating(4.41), 'Проверка корректности работы formatRating с переданным числом 4.41')
    assert('5.0', formatRating(5), 'Проверка корректности работы formatRating с переданным числом 5')
    assert('', formatRating(null), 'Проверка корректности работы formatRating с переданным null')
    assert('', formatRating(undefined), 'Проверка корректности работы formatRating с переданным undefined')
}

// Принимает строку и заменяет специальные HTML-символы:
// &, <, > и " на соответствующие HTML-сущности.
// Если значение равно null или undefined, возвращает пустую строку.
// Апостроф не заменяется.
function assertEscapeHTML() {
    assert('Обычный текст без специальных символов', escapeHTML('Обычный текст без специальных символов'), 'Проверка обычного текста без спец символов')
    assert('&amp;', escapeHTML('&'), 'Проверка escapeHTML с символом &')
    assert('&lt;', escapeHTML('<'), 'Проверка escapeHTML с символом <')
    assert('&gt;', escapeHTML('>'), 'Проверка escapeHTML с символом >')
    assert(`&quot;`, escapeHTML(`"`), 'Проверка escapeHTML с символом "')
    assert('', escapeHTML(null), 'Проверка escapeHTML с null')
    assert('', escapeHTML(undefined), 'Проверка escapeHTML с undefined')
    assert('', escapeHTML(''), 'Проверка escapeHTML с пустой строкой')
    assert('&lt;div title=&quot;test&quot;&gt;&amp;&lt;/div&gt;', escapeHTML('<div title="test">&</div>'), 'Проверка escapeHTML в строке с множеством символов')
}

// Принимает массив значений и объединяет их в одну строку через разделитель " • ".
// Если массив отсутствует (null или undefined), возвращает пустую строку.
function assertGetGenresOrPlatforms() {
    assert('Rock & Roll', getGenresOrPlatforms(['Rock & Roll']), `Проверка getGenresOrPlatforms на массиве с 1 жанром ['Rock & Roll']`)
    assert("Shooter • Puzzle", getGenresOrPlatforms(["Shooter","Puzzle"]), `Проверка getGenresOrPlatforms на массиве такого вида: ["Shooter","Puzzle"]`)
    assert("", getGenresOrPlatforms([]), `Проверка getGenresOrPlatforms на пустом массиве`)
    assert("", getGenresOrPlatforms(null), `Проверка getGenresOrPlatforms с переданым null`)
    assert("", getGenresOrPlatforms(undefined), `Проверка getGenresOrPlatforms с переданым undefined`)
}

// Принимает массив игр и название свойства (genres или platforms).
// Собирает значения указанного свойства, исключает null и undefined,
// удаляет повторяющиеся значения и возвращает отсортированный по алфавиту массив.
function assertGetSortedGamesGenresOrPlatforms() {
    assert([
        'Linux',
        'macOS',
        'Nintendo Switch',
        'PC',
        'PlayStation "Classic"',
        'PlayStation 3',
        'PlayStation 4',
        'PlayStation 5',
        'Xbox 360',
        'Xbox One',
        'Xbox Series S/X'
    ], 
        getSortedGamesGenresOrPlatforms(ARRAY_FOR_TEST, 'platforms'), 
        'Проверка функции getSortedGenresOrPlatforms на массиве платформ на уникальные элементы и расстановку по алфавиту')
    assert([
        'Puzzle', 
        'Rock & Roll', 
        'Shooter'
    ], 
        getSortedGamesGenresOrPlatforms(ARRAY_FOR_TEST, 'genres'), 
        'Проверка функции getSOrtedGenresOrPlatforms на массиве жанров на расстановку по алфавиту и в выборке присутствует null')
}

// paramsToState(genres, platforms, urlParams)
// Преобразует параметры URL в объект состояния каталога.
// Принимает:
//   genres — массив допустимых жанров;
//   platforms — массив допустимых платформ;
//   urlParams — объект URLSearchParams с параметрами URL.
// Возвращает объект состояния с полями:
//   query — поисковый запрос из параметра q или пустую строку;
//   genre — жанр, если он присутствует в массиве genres, иначе пустую строку;
//   platform — платформу, если она присутствует в массиве platforms, иначе пустую строку;
//   sort — допустимый вариант сортировки (rating-desc, released-desc, name-asc),
//          иначе default.
function assertParamsToState() {
    const params1 = new URLSearchParams('?q=Portal&genre=Puzzle&platform=PC&sort=name-asc');
    assert(
        {
        query: 'Portal',
        genre:  'Puzzle',
        platform: 'PC',
        sort:  'name-asc'
    },
    paramsToState(testGenres, testPlatforms, params1),
    'Проверка paramsToState с полностью заполнеными данными'
    )

    const params2 = new URLSearchParams('');
    assert(
        {
        query: '',
        genre:  '',
        platform: '',
        sort:  'default'
    },
    paramsToState(testGenres, testPlatforms, params2),
    'Проверка ParamsToState с пустыми данными'
    )

    const params3 = new URLSearchParams('?q=qwe&genre=182&platform=null&sort=undefined');
    assert(
        {
        query: 'qwe',
        genre:  '',
        platform: '',
        sort:  'default'
    },
    paramsToState(testGenres, testPlatforms, params3),
    'Проверка ParamsToState с выдуманными данными'
    )

    const params4 = new URLSearchParams('?genre=Simulation&sort=rating-desc');
    assert(
        {
        query: '',
        genre:  'Simulation',
        platform: '',
        sort:  'rating-desc'
    },
    paramsToState(testGenres, testPlatforms, params4),
    'Проверка ParamsToState с частично заполненными полями'
    )
}

// stateToParams(state)
// Преобразует объект состояния каталога в объект параметров URL.
// Принимает:
//   state — объект состояния каталога с полями query, genre, platform и sort.
// Возвращает объект параметров URL:
//   q — поисковый запрос из state.query, если он не пустой;
//   genre — жанр, если он выбран;
//   platform — платформа, если она выбрана;
//   sort — вариант сортировки, если он отличается от 'default'.
// Пустые значения и сортировку по умолчанию не добавляет.
function assertStateToParams() {
    const state1 = {
        query: '',
        genre:  'Simulation',
        platform: '',
        sort:  'rating-desc'
    }
    assert(
        {
        genre:  'Simulation',
        sort:  'rating-desc'
        },
        stateToParams(state1),
        'Проверка stateToParams с частично заполненными полями'
    )

    const state2 = {
        query: '',
        genre:  '',
        platform: '',
        sort:  'default'
    }
    assert(
        {},
        stateToParams(state2),
        'Проверка stateToParams с пустыми полями'
    )

    const state3 = {
        query: 'qwe',
        genre:  'Puzzle',
        platform: 'PC',
        sort:  'name-asc'
    }
    assert(
        {
        q: 'qwe',
        genre:  'Puzzle',
        platform: 'PC',
        sort:  'name-asc'
        },
        stateToParams(state3),
        'Проверка stateToParams с полностью заполненными полями'
    )
}
// createUrlFromState(state, url)
//
// Преобразует состояние каталога в новый URL.
// Принимает:
//   state — объект состояния каталога;
//   url — исходный URL в виде строки.
//
// Возвращает:
//   новый объект URL с актуальными параметрами каталога.
//
// Правила:
//   - старые параметры каталога удаляются;
//   - новые параметры добавляются из state;
//   - посторонние параметры URL сохраняются;
//   - исходный URL не изменяется.

function assertCreateUrlFromState() {

    // Проверка полностью заполненного состояния
    const state1 = {
        query: 'Portal',
        genre: 'Puzzle',
        platform: 'PC',
        sort: 'name-asc'
    };

    const url1 = 'https://example.com/games?old=value&q=old';

    const expectedUrl1 = 'https://example.com/games?old=value&q=Portal&genre=Puzzle&platform=PC&sort=name-asc';

    assert(
        expectedUrl1,
        createUrlFromState(state1, url1).href,
        'Проверка createUrlFromState с полностью заполненным состоянием'
    );


    // Проверка частично заполненного состояния
    const state2 = {
        query: '',
        genre: 'Simulation',
        platform: '',
        sort: 'rating-desc'
    };

    const url2 = 'https://example.com/games?q=old&genre=Action&platform=PC&sort=name-asc&campaign=spring';

    const expectedUrl2 = 'https://example.com/games?campaign=spring&genre=Simulation&sort=rating-desc';

    assert(
        expectedUrl2,
        createUrlFromState(state2, url2).href,
        'Проверка createUrlFromState с частично заполненным состоянием'
    );


    // Проверка пустого состояния
    const state3 = {
        query: '',
        genre: '',
        platform: '',
        sort: 'default'
    };

    const url3 = 'https://example.com/games?q=Portal&genre=Puzzle&platform=PC&sort=name-asc&campaign=spring';

    const expectedUrl3 = 'https://example.com/games?campaign=spring';

    assert(
        expectedUrl3,
        createUrlFromState(state3, url3).href,
        'Проверка createUrlFromState с пустым состоянием'
    );


    // Проверка, что исходный URL не изменяется
    const originalUrl = 'https://example.com/games?q=old&campaign=spring';

    const state4 = {
        query: 'Portal',
        genre: '',
        platform: '',
        sort: 'default'
    };

    createUrlFromState(state4, originalUrl);

    assert(
        'https://example.com/games?q=old&campaign=spring',
        originalUrl,
        'Проверка createUrlFromState на отсутствие изменения исходного URL'
    );
}

function assertNormalizeGame() {
    const rawGame = {
        id: 4200,
        name: 'Portal 2',
        released: '2011-04-18',
        background_image: 'https://example.com/cover.jpg',
        rating: 4.57,
        genres: [
            { id: 1, name: 'Puzzle' },
            { id: 2, name: 'Shooter' }
        ],
        platforms: [
            { platform: { id: 4, name: 'PC' } },
            { platform: { id: 5, name: 'Linux' } }
        ]
    };

    const expected = {
        id: 4200,
        name: 'Portal 2',
        released: '2011-04-18',
        background_image: 'https://example.com/cover.jpg',
        rating: 4.57,
        genres: ['Puzzle', 'Shooter'],
        platforms: ['PC', 'Linux']
    };

    assert(
        expected,
        normalizeGame(rawGame),
        'Проверка преобразования объекта RAWG'
    );

    const gameWithoutCollections = {
        id: 1,
        name: 'Test',
        released: null,
        background_image: null,
        rating: 0,
        genres: null,
        platforms: null
    };

    assert(
        {
            id: 1,
            name: 'Test',
            released: null,
            background_image: null,
            rating: 0,
            genres: [],
            platforms: []
        },
        normalizeGame(gameWithoutCollections),
        'Проверка отсутствующих жанров и платформ'
    );

    let hasError = false;

    try {
        normalizeGame({
            id: 1,
            name: 'Test',
            genres: [],
            platforms: [{ platform: null }]
        });
    }
    catch(error) {
        hasError = true;
    }

    assert(
        true,
        hasError,
        'Проверка некорректной структуры платформы'
    );
}

function assertCreateGameUrl() {
    const genres = [
        { id: 7, name: 'Puzzle' },
        { id: 4, name: 'Action' }
    ];

    const platforms = [
        { id: 1, name: 'PC' },
        { id: 3, name: 'Linux' }
    ];

    const state1 = {
        query: '  Portal  ',
        genre: 'Puzzle',
        platform: 'PC',
        sort: 'rating-desc',
        page: 2
    };

    const url1 = createGameUrl(
        state1,
        'test-key',
        genres,
        platforms
    );

    assert('Portal', url1.searchParams.get('search'),
        'Удаление пробелов в поисковом запросе');

    assert('7', url1.searchParams.get('genres'),
        'Передача ID жанра');

    assert('1', url1.searchParams.get('platforms'),
        'Передача ID платформы');

    assert('-rating', url1.searchParams.get('ordering'),
        'Сортировка по рейтингу');

    assert('2', url1.searchParams.get('page'),
        'Передача номера страницы');

    assert('20', url1.searchParams.get('page_size'),
        'Размер страницы');

    assert('test-key', url1.searchParams.get('key'),
        'Передача API-ключа');

    const state2 = {
        query: '',
        genre: '',
        platform: '',
        sort: 'default',
        page: 1
    };

    const url2 = createGameUrl(
        state2,
        'test-key',
        genres,
        platforms
    );

    assert(null, url2.searchParams.get('search'),
        'Отсутствие пустого поискового запроса');

    assert(null, url2.searchParams.get('genres'),
        'Отсутствие пустого жанра');

    assert(null, url2.searchParams.get('platforms'),
        'Отсутствие пустой платформы');

    assert('-added', url2.searchParams.get('ordering'),
        'Сортировка по умолчанию');

    assert(null, url2.searchParams.get('page'),
        'Первая страница не добавляется в URL');

    const state3 = {
        query: '',
        genre: 'Unknown',
        platform: 'Unknown',
        sort: 'name-asc',
        page: 1
    };

    const url3 = createGameUrl(
        state3,
        'test-key',
        genres,
        platforms
    );

    assert(null, url3.searchParams.get('genres'),
        'Неизвестный жанр не передаётся в API');

    assert(null, url3.searchParams.get('platforms'),
        'Неизвестная платформа не передаётся в API');

    assert('name', url3.searchParams.get('ordering'),
        'Сортировка по названию');
}

function assertValidatePaginatedResponse() {
    const validData = {
        count: 20,
        next: 'https://example.com/?page=2',
        previous: null,
        results: []
    };

    assert(
        validData,
        validatePaginatedResponse(validData),
        'Проверка корректного ответа API'
    );

    const emptyData = {
        count: 0,
        next: null,
        previous: null,
        results: []
    };

    assert(
        emptyData,
        validatePaginatedResponse(emptyData),
        'Проверка пустого ответа API'
    );

    const invalidData = [
        null,
        undefined,
        [],
        'invalid',
        {},
        { count: -1, next: null, previous: null, results: [] },
        { count: 1, next: null, previous: null, results: {} },
        { count: 1, next: 10, previous: null, results: [] },
        { count: 1, next: null, previous: false, results: [] },
        { count: 1.5, next: null, previous: null, results: [] }
    ];

    for(let i = 0; i < invalidData.length; i++) {
        let hasError = false;

        try {
            validatePaginatedResponse(invalidData[i]);
        }
        catch(error) {
            hasError = true;
        }

        assert(
            true,
            hasError,
            'Проверка отклонения некорректного ответа API №' + i
        );
    }
}

function assertIsValidateDictionaries() {
    const validDictionaries = {
        genres: [
            { id: 1, name: 'Action' }
        ],
        platforms: [
            { id: 2, name: 'PC' }
        ],
        savedAt: Date.now()
    };

    assert(
        true,
        isValidateDictionaries(validDictionaries),
        'Проверка корректных справочников'
    );

    const invalidDictionaries = [
        null,
        undefined,
        {},
        { genres: [], platforms: [] },
        {
            genres: [{ id: 1, name: '' }],
            platforms: [],
            savedAt: Date.now()
        },
        {
            genres: [{ id: NaN, name: 'Action' }],
            platforms: [],
            savedAt: Date.now()
        },
        {
            genres: [],
            platforms: [{ id: 1, name: '  ' }],
            savedAt: Date.now()
        },
        {
            genres: [],
            platforms: [],
            savedAt: Date.now() - 25 * 60 * 60 * 1000
        },
        {
            genres: [],
            platforms: [],
            savedAt: Date.now() + 1000
        }
    ];

    for(let i = 0; i < invalidDictionaries.length; i++) {
        assert(
            null,
            isValidateDictionaries(invalidDictionaries[i]),
            'Проверка отклонения некорректного кэша №' + i
        );
    }
}

function assertGetSafeImageUrl() {
    assert(
        'https://example.com/image.jpg',
        getSafeImageUrl('https://example.com/image.jpg'),
        'Проверка абсолютного HTTPS-адреса'
    );

    assert(
        null,
        getSafeImageUrl('http://example.com/image.jpg'),
        'HTTP-адрес должен отклоняться'
    );

    assert(
        null,
        getSafeImageUrl('javascript:alert(1)'),
        'JavaScript-протокол должен отклоняться'
    );

    assert(
        null,
        getSafeImageUrl('data:image/png;base64,AAAA'),
        'Data URL должен отклоняться'
    );

    assert(
        null,
        getSafeImageUrl('/images/cover.jpg'),
        'Относительный адрес должен отклоняться'
    );

    assert(
        null,
        getSafeImageUrl('example.com/image.jpg'),
        'Адрес без протокола должен отклоняться'
    );

    assert(
        null,
        getSafeImageUrl(null),
        'Проверка null'
    );

    assert(
        null,
        getSafeImageUrl(undefined),
        'Проверка undefined'
    );

    assert(
        null,
        getSafeImageUrl(''),
        'Проверка пустой строки'
    );
}

function assertRenderPageButton() {
    const activeButton = renderPageButton(3, 3);

    assert(
        true,
        activeButton.includes('pagination__button--active'),
        'Активная кнопка получает соответствующий класс'
    );

    assert(
        true,
        activeButton.includes('disabled'),
        'Активная кнопка отключена'
    );

    assert(
        true,
        activeButton.includes('aria-current="page"'),
        'Активная кнопка получает aria-current'
    );

    const inactiveButton = renderPageButton(2, 3);

    assert(
        false,
        inactiveButton.includes('pagination__button--active'),
        'Неактивная кнопка не получает активный класс'
    );

    assert(
        false,
        inactiveButton.includes('disabled'),
        'Неактивная кнопка не отключена'
    );

    assert(
        true,
        inactiveButton.includes('data-page="2"'),
        'Кнопка содержит номер страницы'
    );
}

function runChecks() {
    assertFormatYear();
    assertFormatRating();
    assertEscapeHTML();
    assertGetSafeImageUrl();
    assertGetGenresOrPlatforms();
    assertGetSortedGamesGenresOrPlatforms();
    assertNormalizeGame();
    assertParamsToState();
    assertStateToParams();
    assertCreateUrlFromState();
    assertCreateGameUrl();
    assertValidatePaginatedResponse();
    assertIsValidateDictionaries();
    assertRenderPageButton();

    console.log('Все проверки успешно пройдены');
}

runChecks();
