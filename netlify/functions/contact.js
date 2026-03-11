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

    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, headers: CORS_HEADERS, body: JSON.stringify({ error: 'Method not allowed' }) };
    }

    try {
        const body = JSON.parse(event.body || '{}');
        const { name, email, phone, service, message } = body;

        // Validation
        if (!name || name.length < 2) {
            return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: 'Jméno je povinné (min. 2 znaky)' }) };
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: 'Neplatný e-mail' }) };
        }
        if (!message || message.length < 10) {
            return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: 'Zpráva je povinná (min. 10 znaků)' }) };
        }

        const sql = getDb();

        await sql`
            INSERT INTO messages (name, email, phone, message)
            VALUES (${name}, ${email}, ${phone || null}, ${(service ? '[' + service + '] ' : '') + message})
        `;

        return {
            statusCode: 200,
            headers: CORS_HEADERS,
            body: JSON.stringify({ success: true, message: 'Zpráva byla odeslána' })
        };

    } catch (error) {
        console.error('Contact error:', error);
        return {
            statusCode: 500,
            headers: CORS_HEADERS,
            body: JSON.stringify({ error: 'Chyba při odesílání zprávy' })
        };
    }
};
