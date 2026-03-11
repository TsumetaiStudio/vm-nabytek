const { getDb } = require('./lib/db');

/**
 * Database seed function.
 * Run once after Neon extension is connected.
 * Invoke via: https://your-site.netlify.app/api/db-seed
 */
exports.handler = async (event) => {
    if (event.httpMethod !== 'POST' && event.httpMethod !== 'GET') {
        return { statusCode: 405, body: 'Method not allowed' };
    }

    try {
        const sql = getDb();

        // Create tables
        await sql`
            CREATE TABLE IF NOT EXISTS products (
                id SERIAL PRIMARY KEY,
                name VARCHAR(200) NOT NULL,
                slug VARCHAR(200) UNIQUE NOT NULL,
                description TEXT,
                short_desc VARCHAR(500),
                price DECIMAL(10,2) NOT NULL,
                category VARCHAR(100) NOT NULL,
                images TEXT[] DEFAULT '{}',
                featured BOOLEAN DEFAULT false,
                in_stock BOOLEAN DEFAULT true,
                dimensions VARCHAR(200),
                material VARCHAR(200),
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `;

        await sql`
            CREATE TABLE IF NOT EXISTS customers (
                id SERIAL PRIMARY KEY,
                email VARCHAR(320) UNIQUE NOT NULL,
                password_hash VARCHAR(200) NOT NULL,
                name VARCHAR(200) NOT NULL,
                phone VARCHAR(20),
                address TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `;

        await sql`
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                customer_id INTEGER REFERENCES customers(id),
                status VARCHAR(50) DEFAULT 'pending',
                total DECIMAL(10,2) NOT NULL,
                note TEXT,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
        `;

        await sql`
            CREATE TABLE IF NOT EXISTS order_items (
                id SERIAL PRIMARY KEY,
                order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
                product_id INTEGER REFERENCES products(id),
                quantity INTEGER NOT NULL DEFAULT 1,
                price DECIMAL(10,2) NOT NULL
            )
        `;

        await sql`
            CREATE TABLE IF NOT EXISTS quotes (
                id SERIAL PRIMARY KEY,
                customer_id INTEGER REFERENCES customers(id),
                description TEXT NOT NULL,
                room_type VARCHAR(100),
                budget_range VARCHAR(100),
                status VARCHAR(50) DEFAULT 'new',
                admin_note TEXT,
                quote_price DECIMAL(10,2),
                created_at TIMESTAMP DEFAULT NOW()
            )
        `;

        await sql`
            CREATE TABLE IF NOT EXISTS portfolio (
                id SERIAL PRIMARY KEY,
                title VARCHAR(200) NOT NULL,
                description TEXT,
                category VARCHAR(100),
                images TEXT[] DEFAULT '{}',
                featured BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `;

        await sql`
            CREATE TABLE IF NOT EXISTS messages (
                id SERIAL PRIMARY KEY,
                name VARCHAR(200) NOT NULL,
                email VARCHAR(320) NOT NULL,
                phone VARCHAR(20),
                message TEXT NOT NULL,
                read BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `;

        // Seed products (only if empty)
        const existing = await sql`SELECT COUNT(*) as count FROM products`;
        if (parseInt(existing[0].count, 10) === 0) {
            await sql`
                INSERT INTO products (name, slug, short_desc, description, price, category, images, material, dimensions, featured) VALUES
                ('Kuchyně Milano', 'kuchyne-milano', 'Moderní kuchyňská linka v matné bílé s dřevěnými akcenty. Soft-close zásuvky, integrované LED osvětlení.', 'Moderní kuchyňská linka v matné bílé s dřevěnými akcenty. Soft-close zásuvky, integrované LED osvětlení pod horními skříňkami, kamenná pracovní deska. Kompletní řešení včetně spotřebičů na přání.', 189000, 'kuchyne', ARRAY['https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80'], 'Lamino + masivní dub', '360 × 65 × 220 cm', true),
                ('Kuchyně Provence', 'kuchyne-provence', 'Klasická kuchyně s frezovanými dvířky a kamennou deskou. Venkovský styl v moderním provedení.', 'Klasická kuchyně s frezovanými dvířky a kamennou deskou. Venkovský styl v moderním provedení. Dostupná v bílé, krémové a šedozelené.', 245000, 'kuchyne', ARRAY['https://images.unsplash.com/photo-1600585152220-90363fe7e115?w=800&q=80'], 'MDF lakovaný + žula', '420 × 65 × 240 cm', true),
                ('Vestavěná skříň Classic', 'skrin-classic', 'Vestavěná skříň s posuvnými dveřmi a zrcadlem. Optimální využití prostoru v ložnici.', 'Vestavěná skříň s posuvnými dveřmi a zrcadlem. Optimální využití prostoru v ložnici. Vnitřní uspořádání na míru — police, tyče, zásuvky.', 45000, 'skrine', ARRAY['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'], 'Lamino + zrcadlo', '280 × 60 × 260 cm', false),
                ('Šatní skříň Loft', 'skrin-loft', 'Industriální šatní skříň s kovovými detaily. Otevřená i uzavřená část.', 'Industriální šatní skříň s kovovými detaily. Otevřená i uzavřená část pro přehledné uspořádání oblečení a doplňků.', 38000, 'skrine', ARRAY['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'], 'Dub sonoma + kov', '200 × 55 × 220 cm', false),
                ('Jídelní stůl Rustik', 'stul-rustik', 'Masivní jídelní stůl z dubového dřeva s kovovými nohami. Pro 6–8 osob.', 'Masivní jídelní stůl z dubového dřeva s kovovými nohami. Olejovaný povrch, přírodní vzhled. Pro 6–8 osob.', 32000, 'stoly', ARRAY['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&q=80'], 'Masivní dub + ocel', '200 × 100 × 76 cm', true),
                ('Pracovní stůl Home Office', 'stul-home-office', 'Ergonomický pracovní stůl s kabelovým managementem a integrovanou zásuvkou.', 'Ergonomický pracovní stůl s kabelovým managementem a integrovanou zásuvkou. Ideální pro práci z domova.', 18000, 'stoly', ARRAY['https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?w=800&q=80'], 'Lamino + kov', '160 × 80 × 76 cm', false),
                ('Postel Natura', 'postel-natura', 'Čalouněná postel s úložným prostorem a lamelovým roštem. Komfort pro klidný spánek.', 'Čalouněná postel s úložným prostorem a lamelovým roštem. Pratelný potah, volitelná výška čela.', 28000, 'postele', ARRAY['https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80'], 'Čalouněná látka + lamelový rošt', '180 × 200 cm', false),
                ('TV stěna Moderna', 'tv-stena-moderna', 'Obývací stěna s místem pro TV do 75". Integrované LED podsvícení.', 'Obývací stěna s místem pro TV do 75". Integrované LED podsvícení, skryté úložné prostory, push-to-open systém.', 42000, 'ostatni', ARRAY['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'], 'Lamino + sklo', '320 × 45 × 180 cm', false),
                ('Knihovna Tower', 'knihovna-tower', 'Vysoká knihovna se žebříkem. Elegantní řešení pro domácí knihovnu.', 'Vysoká knihovna se žebříkem. Elegantní řešení pro domácí knihovnu. Kapacita přes 300 knih.', 26000, 'ostatni', ARRAY['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'], 'MDF lakovaný + buk', '200 × 35 × 260 cm', false)
            `;
        }

        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ success: true, message: 'Database seeded successfully' })
        };

    } catch (error) {
        console.error('Seed error:', error);
        return {
            statusCode: 500,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ error: error.message })
        };
    }
};
