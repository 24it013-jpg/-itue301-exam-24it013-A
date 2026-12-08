// Logs the HTTP method, path, status code and response time of every request.
function requestLogger(req, res, next) {
  const startTime = Date.now();

  // 'finish' fires once the response has been fully sent to the client.
  res.on('finish', () => {
    const responseTime = Date.now() - startTime;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${responseTime}ms`);
  });

  next();
}

module.exports = requestLogger;
