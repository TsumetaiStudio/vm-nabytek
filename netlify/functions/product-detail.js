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
        const id = event.queryStringParameters?.id;

        if (!id) {
            return {
                statusCode: 400,
                headers: CORS_HEADERS,
                body: JSON.stringify({ error: 'Missing product id' })
            };
        }

        const [product] = await sql`
            SELECT id, name, slug, description, short_desc, price, category, images, material, dimensions, in_stock
            FROM products
            WHERE id = ${parseInt(id, 10)}
        `;

        if (!product) {
            return {
                statusCode: 404,
                headers: CORS_HEADERS,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }

        return {
            statusCode: 200,
            headers: CORS_HEADERS,
            body: JSON.stringify({ product })
        };

    } catch (error) {
        console.error('Product detail error:', error);
        return {
            statusCode: 500,
            headers: CORS_HEADERS,
            body: JSON.stringify({ error: 'Internal server error' })
        };
    }
};
