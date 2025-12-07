import('./server.js').catch(err => {
    console.error('=== SERVER STARTUP ERROR ===');
    console.error('Error message:', err.message);
    console.error('Error stack:', err.stack);
    console.error('Error cause:', err.cause);
    process.exit(1);
});
