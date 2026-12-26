// Lesson text, study pages and the search index load when a reader first needs them.
const files = new Map();

export function createLoader(version, get = url => fetch(url)) {
  return function load(name) {
    if (!files.has(name)) {
      const request = get(`./content/${name}.json?v=${version}`).then(response => {
        if (!response.ok) throw new Error(`${name} returned ${response.status}`);
        return response.json();
      });
      files.set(name, request);
      // Forget a failed request so that the next visit tries again.
      request.catch(() => files.delete(name));
    }
    return files.get(name);
  };
}
