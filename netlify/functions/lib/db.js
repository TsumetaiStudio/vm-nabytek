const { neon } = require('@neondatabase/serverless');

/**
 * Get a Neon SQL client.
 * Uses DATABASE_URL from Netlify Extension (auto-provisioned).
 */
function getDb() {
    if (!process.env.DATABASE_URL) {
        throw new Error('DATABASE_URL not configured. Install the Neon Netlify Extension.');
    }
    return neon(process.env.DATABASE_URL);
}

module.exports = { getDb };
