const API_KEY = '19f84e11932abbc79e6d83f82d6d1045';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original/';

const requests = {
    fetchTrending: `/trending/all/week?api_key=${API_KEY}&language=en-US`,
    fetchNetflixOriginals: `/discover/tv?api_key=${API_KEY}&with_networks=213`,
    fetchTopRated: `/movie/top_rated?api_key=${API_KEY}&language=en-US`,
    fetchActionMovies: `/discover/movie?api_key=${API_KEY}&with_genres=28`,
    fetchComedyMovies: `/discover/movie?api_key=${API_KEY}&with_genres=35`,
    fetchHorrorMovies: `/discover/movie?api_key=${API_KEY}&with_genres=27`,
    fetchRomanceMovies: `/discover/movie?api_key=${API_KEY}&with_genres=10749`,
    fetchDocumentaries: `/discover/movie?api_key=${API_KEY}&with_genres=99`,
};

// --- Expanded Mock Data Fallback ---
const mockMovies = [
    { title: "Stranger Things", backdrop_path: "/56v2KjBlU4XaOv9rVYkJu64HIIV.jpg", poster_path: "/49WJfeN0moxb9IPfGn8AIqMGskD.jpg", overview: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange little girl.", name: "Stranger Things" },
    { title: "The Crown", backdrop_path: "/jBJWaqoSCiARWtfV0GlqHrcdidd.jpg", poster_path: "/mbm8k3GFhXS0ROd9AD1gqYbIFbM.jpg", overview: "Follows the political rivalries and romance of Queen Elizabeth II's reign and the events that shaped the second half of the twentieth century.", name: "The Crown" },
    { title: "Ozark", backdrop_path: "/m7FQiO2m9a0UjOpTjY1Q6j0cZ0.jpg", poster_path: "/oyG9TL7FcRP4EZ9Vid6uKzwdndz.jpg", overview: "A financial advisor drags his family from Chicago to the Missouri Ozarks, where he must launder $500 million in five years to appease a drug boss.", name: "Ozark" },
    { title: "Money Heist", backdrop_path: "/gD830J0sf5gagnnNqR6a8e8y0u.jpg", poster_path: "/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg", overview: "To carry out the biggest heist in history, a mysterious man called The Professor recruits a band of eight robbers who have a single characteristic: none of them has anything to lose.", name: "Money Heist" },
    { title: "The Witcher", backdrop_path: "/jBJWaqoSCiARWtfV0GlqHrcdidd.jpg", poster_path: "/7vjaCdMw15FEbXyWDTVrC69gLyj.jpg", overview: "Geralt of Rivia, a mutated monster-hunter for hire, journeys toward his destiny in a turbulent world where people often prove more wicked than beasts.", name: "The Witcher" },
    { title: "Bridgerton", backdrop_path: "/qa3N36J1z1e9c2j3.jpg", poster_path: "/u3bZgnGQ9TWA420S41a2.jpg", overview: "Wealth, lust, and betrayal set against the backdrop of Regency-era England, seen through the eyes of the powerful Bridgerton family.", name: "Bridgerton" },
    { title: "Dark", backdrop_path: "/3lBDg3i6PxhBTww51jy.jpg", poster_path: "/apbrbWs8M9lyOpJYu5ZZwpFzyHe.jpg", overview: "A missing child causes four families to help each other for answers. What they could not imagine is that this mystery would be connected to innumerable other secrets of the small town.", name: "Dark" },
    { title: "Narcos", backdrop_path: "/rnb1tB2pt3H0A5.jpg", poster_path: "/pp2iH6.jpg", overview: "A chronicled look at the criminal exploits of Colombian drug lord Pablo Escobar, as well as the many other drug kingpins who plagued the country through the years.", name: "Narcos" }
];

// --- Global Error Handler to show issues on screen ---
window.onerror = function (message, source, lineno, colno, error) {
    console.error("Global Error Caught:", message);
    const heroTitle = document.getElementById('hero-title');
    const heroDesc = document.getElementById('hero-overview');
    if (heroTitle && (heroTitle.innerText === 'Loading...' || heroTitle.innerText === 'Error Loading')) {
        heroTitle.innerText = 'Something went wrong';
        heroDesc.innerText = `Error: ${message}. Check console for details.`;
        heroTitle.style.color = 'red';
    }
};

// --- Application Logic ---

async function fetchData(endpoint) {
    try {
        const response = await fetch(`${BASE_URL}${endpoint}`);
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.warn(`Failed to fetch ${endpoint} (${error.message}), falling back to mock data.`);
        // Return shuffled mock data for variety
        return [...mockMovies].sort(() => 0.5 - Math.random());
    }
}

// Function to set the Hero Section (Featured Movie)
async function setHeroMovie() {
    const movies = await fetchData(requests.fetchNetflixOriginals);
    if (!movies || movies.length === 0) {
        document.getElementById('hero-title').innerText = "No Movies Found";
        return;
    }

    // Filter movies that actually have a backdrop image
    const validMovies = movies.filter(movie => movie.backdrop_path);
    if (validMovies.length === 0) return;

    const randomMovie = validMovies[Math.floor(Math.random() * validMovies.length)];

    document.getElementById('hero-title').innerText = randomMovie.title || randomMovie.name || randomMovie.original_name;
    document.getElementById('hero-overview').innerText = truncate(randomMovie.overview, 150);

    // Set background image
    const heroElement = document.getElementById('hero');
    // Sanitize path to avoid double slashes if path starts with /
    const backdropPath = randomMovie.backdrop_path.startsWith('/') ? randomMovie.backdrop_path.substring(1) : randomMovie.backdrop_path;
    heroElement.style.backgroundImage = `url("${IMAGE_BASE_URL}${backdropPath}")`;
}

// Function to create a row of movies
// We return the DOM element instead of appending immediately to control order
async function createRowElement(title, endpoint, isLargeRow = false) {
    const movies = await fetchData(endpoint);
    if (!movies) return null;

    const row = document.createElement('div');
    row.className = 'row';

    const rowTitle = document.createElement('h2');
    rowTitle.className = 'row-title';
    rowTitle.innerText = title;
    row.appendChild(rowTitle);

    const rowPosters = document.createElement('div');
    rowPosters.className = 'row-posters';

    // Duplicate movies to ensure scrolling if list is short
    const displayMovies = movies.length < 10 ? [...movies, ...movies] : movies;

    displayMovies.forEach(movie => {
        // Only display if image is available
        const rawPath = isLargeRow ? movie.poster_path : movie.backdrop_path;
        if (!rawPath) return;

        const imagePath = rawPath.startsWith('/') ? rawPath.substring(1) : rawPath;

        const img = document.createElement('img');
        img.className = `row-poster ${isLargeRow ? 'row-poster-large' : ''}`;
        img.src = `${IMAGE_BASE_URL}${imagePath}`;
        img.alt = movie.name || movie.title;

        // Setup error handler for broken images to remove them
        img.onerror = function () {
            this.style.display = 'none';
        };

        rowPosters.appendChild(img);
    });

    row.appendChild(rowPosters);
    return row;
}

// Helper to truncate text
function truncate(str, n) {
    return str?.length > n ? str.substr(0, n - 1) + "..." : str;
}

// Navbar scroll effect
window.addEventListener("scroll", () => {
    const navbar = document.getElementById("navbar");
    if (window.scrollY > 100) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }
});

// Initialization
document.addEventListener("DOMContentLoaded", async () => {
    try {
        // 1. Set Hero
        await setHeroMovie();

        // 2. Fetch all rows concurrently but append in order
        const rowsContainer = document.getElementById('rows-container');

        // Define the desired rows configurations
        const rowConfigs = [
            { title: "NETFLIX ORIGINALS", endpoint: requests.fetchNetflixOriginals, isLarge: true },
            { title: "Trending Now", endpoint: requests.fetchTrending, isLarge: false },
            { title: "Top Rated", endpoint: requests.fetchTopRated, isLarge: false },
            { title: "Action Movies", endpoint: requests.fetchActionMovies, isLarge: false },
            { title: "Comedy Movies", endpoint: requests.fetchComedyMovies, isLarge: false },
            { title: "Horror Movies", endpoint: requests.fetchHorrorMovies, isLarge: false },
            { title: "Romance Movies", endpoint: requests.fetchRomanceMovies, isLarge: false },
            { title: "Documentaries", endpoint: requests.fetchDocumentaries, isLarge: false }
        ];

        // Create promises for all rows
        const rowPromises = rowConfigs.map(config => createRowElement(config.title, config.endpoint, config.isLarge));

        // Wait for all to resolve (so we maintain order)
        const rows = await Promise.all(rowPromises);

        // Append them to the DOM
        rows.forEach(row => {
            if (row) rowsContainer.appendChild(row);
        });
    } catch (err) {
        console.error("Initialization Error:", err);
        const heroTitle = document.getElementById('hero-title');
        if (heroTitle) {
            heroTitle.innerText = "Error initializing app";
            const desc = document.getElementById('hero-overview');
            if (desc) desc.innerText = err.message;
        }
    }
});
