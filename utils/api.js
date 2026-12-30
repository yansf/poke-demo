// utils/api.js
const { getSpeciesColorTheme } = require('./color');

const GRAPHQL_ENDPOINT = 'https://graphql.pokeapi.co/v1beta2';
const DEFAULT_PAGE_SIZE = 5;

/**
 * NOTE ON SCHEMA:
 * PokéAPI's live v1beta2 endpoint removed the legacy `pokemon_v2_` table prefix
 * that appeared in v1beta screenshots:
 *   pokemon_v2_pokemonspecies   -> pokemonspecies
 *   pokemon_v2_pokemoncolor     -> pokemoncolor
 *   pokemon_v2_pokemons         -> pokemons
 *   pokemon_v2_pokemonabilities -> pokemonabilities
 *   pokemon_v2_ability          -> ability
 *
 * Verified live against https://graphql.pokeapi.co/v1beta2.
 */
const SEARCH_SPECIES_QUERY = `
  query SearchPokemonSpecies($name: String!, $limit: Int!, $offset: Int!) {
    pokemonspecies(
      where: { name: { _ilike: $name } }
      limit: $limit
      offset: $offset
      order_by: { id: asc }
    ) {
      id
      name
      capture_rate
      pokemoncolor {
        id
        name
      }
      pokemons(order_by: { id: asc }) {
        id
        name
        pokemonabilities(order_by: { id: asc }) {
          id
          ability {
            name
          }
        }
      }
    }
    pokemonspecies_aggregate(where: { name: { _ilike: $name } }) {
      aggregate {
        count
      }
    }
  }
`;

const ARTWORK_BASE_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork';
const FALLBACK_ARTWORK = '/assets/pokeball-placeholder.svg';

/**
 * Build the official PokéAPI artwork URL for a given Pokémon ID.
 *
 * @param {number|string} pokemonId
 * @returns {string}
 */
function getArtworkUrl(pokemonId) {
  if (!pokemonId) {
    return FALLBACK_ARTWORK;
  }
  return `${ARTWORK_BASE_URL}/${pokemonId}.png`;
}

/**
 * Compute normalized capture rate percentage (PokéAPI max capture_rate is 255).
 *
 * @param {number} captureRate
 * @returns {number}
 */
function getCaptureRatePercent(captureRate) {
  if (typeof captureRate !== 'number' || Number.isNaN(captureRate)) {
    return 0;
  }
  return Math.max(4, Math.min(100, Math.round((captureRate / 255) * 100)));
}

/**
 * Format raw API species records into view-friendly objects.
 *
 * @param {Array} rawList - Raw pokemonspecies list from GraphQL response
 * @returns {Array} Normalized species list
 */
function normalizeSpeciesList(rawList = []) {
  return rawList.map((species) => {
    const colorName = species.pokemoncolor ? species.pokemoncolor.name : 'white';
    const colorTheme = getSpeciesColorTheme(colorName);
    const captureRatePercent = getCaptureRatePercent(species.capture_rate);

    const pokemons = (species.pokemons || []).map((poke) => {
      const abilities = (poke.pokemonabilities || [])
        .map((entry) => (entry.ability ? entry.ability.name : ''))
        .filter(Boolean);

      return {
        id: poke.id,
        name: poke.name,
        abilities,
        artworkUrl: getArtworkUrl(poke.id),
        speciesId: species.id,
        speciesName: species.name,
        captureRate: species.capture_rate,
        captureRatePercent,
        colorName: colorTheme.colorName,
      };
    });

    const primaryArtworkUrl =
      pokemons.length > 0 ? pokemons[0].artworkUrl : getArtworkUrl(species.id);

    return {
      id: species.id,
      name: species.name,
      captureRate: species.capture_rate,
      captureRatePercent,
      artworkUrl: primaryArtworkUrl,
      colorName: colorTheme.colorName,
      colorTheme,
      pokemons,
    };
  });
}

/**
 * Execute a fuzzy search for Pokémon species with pagination.
 *
 * @param {Object} options
 * @param {string} options.keyword - Search keyword entered by the user
 * @param {number} [options.page=1] - 1-based page number
 * @param {number} [options.pageSize=5] - Number of species per page
 * @returns {Promise<{ list: Array, totalCount: number, page: number, pageSize: number, totalPages: number }>}
 */
function searchPokemonSpecies({ keyword, page = 1, pageSize = DEFAULT_PAGE_SIZE }) {
  const trimmed = (keyword || '').trim();
  const safePage = Math.max(1, Number(page) || 1);
  const safePageSize = Math.max(1, Number(pageSize) || DEFAULT_PAGE_SIZE);
  const offset = (safePage - 1) * safePageSize;

  return new Promise((resolve, reject) => {
    wx.request({
      url: GRAPHQL_ENDPOINT,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
      },
      data: {
        query: SEARCH_SPECIES_QUERY,
        variables: {
          name: `%${trimmed}%`,
          limit: safePageSize,
          offset,
        },
      },
      success(res) {
        if (res.statusCode < 200 || res.statusCode >= 300) {
          reject(new Error(`Request failed with status ${res.statusCode}`));
          return;
        }

        const body = res.data || {};
        if (body.errors && body.errors.length > 0) {
          reject(new Error(body.errors[0].message || 'GraphQL query error'));
          return;
        }

        const data = body.data || {};
        const list = normalizeSpeciesList(data.pokemonspecies || []);
        const totalCount =
          data.pokemonspecies_aggregate &&
          data.pokemonspecies_aggregate.aggregate &&
          typeof data.pokemonspecies_aggregate.aggregate.count === 'number'
            ? data.pokemonspecies_aggregate.aggregate.count
            : list.length;
        const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));

        resolve({
          list,
          totalCount,
          page: safePage,
          pageSize: safePageSize,
          totalPages,
        });
      },
      fail(err) {
        reject(new Error((err && err.errMsg) || 'Network error. Please check your connection.'));
      },
    });
  });
}

module.exports = {
  GRAPHQL_ENDPOINT,
  DEFAULT_PAGE_SIZE,
  SEARCH_SPECIES_QUERY,
  FALLBACK_ARTWORK,
  getArtworkUrl,
  getCaptureRatePercent,
  normalizeSpeciesList,
  searchPokemonSpecies,
};
