// Global error handler. Register this LAST in server.js, after all routes.
// Any error passed to next(err) — or thrown in a sync handler — lands here.
export const errorHandler = (err, req, res, next) => {
    console.error(err);

    const status = err.status || err.statusCode || 500;
    res.status(status).json({
        error: err.message || 'Internal server error'
    });
};

// Catch-all for unmatched routes. Register just before errorHandler.
export const notFound = (req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};
