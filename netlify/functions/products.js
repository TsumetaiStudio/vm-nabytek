const { getDb } = require('./lib/db');

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
};

exports.handler = async (event) => {
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers: CORS_HEADERS, body: '' };
    }

    try {
        const sql = getDb();

        if (event.httpMethod === 'GET') {
            const category = event.queryStringParameters?.category;

            let products;
            if (category && category !== 'all') {
                products = await sql`
                    SELECT id, name, slug, short_desc, price, category, images, material, dimensions
                    FROM products
                    WHERE category = ${category}
                    ORDER BY featured DESC, created_at DESC
                `;
            } else {
                products = await sql`
                    SELECT id, name, slug, short_desc, price, category, images, material, dimensions
                    FROM products
                    ORDER BY featured DESC, created_at DESC
                `;
            }

            return {
                statusCode: 200,
                headers: CORS_HEADERS,
                body: JSON.stringify({ products })
            };
        }

        return {
            statusCode: 405,
            headers: CORS_HEADERS,
            body: JSON.stringify({ error: 'Method not allowed' })
        };

    } catch (error) {
        console.error('Products error:', error);
        return {
            statusCode: 500,
            headers: CORS_HEADERS,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};
