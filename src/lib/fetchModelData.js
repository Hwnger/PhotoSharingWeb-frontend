/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL to issue the GET request.
 * @returns {Promise}       A promise that resolves to the response data (JSON)
 *                          or rejects with an error.
 */
const BACKEND_URL = "http://localhost:8080";

function fetchModel(url) {

  const fullUrl = `${BACKEND_URL}${url}`;
  return fetch(fullUrl)
    .then((response) => {

      if (!response.ok) {

        return response.text().then((text) => {
          throw new Error(`HTTP Error ${response.status}: ${text || response.statusText}`);
        });
      }

      return response.json();
    })
    .catch((error) => {

      console.error('fetchModel failed:', error);
      throw error;
    });
}

export default fetchModel;