import app from '../server/index.js';

export default (req, res) => {
  const requestPath = req.url.split('?')[0];
  if (requestPath !== '/api' && !requestPath.startsWith('/api/')) {
    req.url = `/api${req.url}`;
  }
  return app(req, res);
};
