export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8080'
).replace(/\/+$/, '');
export const SOCKET_URL = (
  import.meta.env.VITE_SOCKET_URL || API_URL
).replace(/\/+$/, '');
export const GRAPHQL_URL = `${API_URL}/graphql`;

export const getImageUrl = imagePath => {
  if (!imagePath) {
    return '';
  }
  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }
  const normalizedPath = imagePath.replace(/\\/g, '/').replace(/^\/+/, '');
  return `${API_URL}/${normalizedPath}`;
};
