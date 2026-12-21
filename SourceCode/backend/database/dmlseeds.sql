INSERT INTO categories (name, slug, description) VALUES
    ('Guides & Books', 'guides-books', 'Everyday cooking books, creative sketchbook guides, and practical home care reads.'),
    ('Music Discs', 'music-discs', 'Relaxing vinyl LPs, acoustic albums, and cozy lo-fi soundtracks.'),
    ('Pixel Stationery', 'pixel-stationery', 'Grid notebooks, smooth gel pens, pastel sticky notes, and planner stickers.'),
    ('Block Sets & Toys', 'block-sets-toys', 'Cozy build sets, classic board games, and minimal wooden desk figurines.'),
    ('Desk Gear & Gifts', 'desk-gear-gifts', 'Warm ambient lamps, wooden desk organizers, ceramic mugs, and thoughtful gifts.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO products (category_id, sku, title, author_or_creator, description, price, stock_quantity, image_url) VALUES
    -- Guides & Books
    ((SELECT id FROM categories WHERE slug = 'guides-books'), 'CT-BK-001', 'Simple Home Cooking', 'Alex Vance', 'Easy weeknight recipes, pantry essentials, and step-by-step home cooking tips.', 24.99, 18, '/images/redstone-handbook.png'),
    ((SELECT id FROM categories WHERE slug = 'guides-books'), 'CT-BK-002', 'Sketchbook Guide', 'E. Blockwright', 'Beginner-friendly drawing exercises, shading basics, and weekend sketching prompts.', 19.50, 25, '/images/overworld-novel.png'),
    ((SELECT id FROM categories WHERE slug = 'guides-books'), 'CT-BK-003', 'Indoor Plant Care Guide', 'Studio Craft', 'Practical watering schedules, light placement advice, and repotting tips for houseplants.', 29.00, 9, '/images/block-atlas.png'),

    -- Music Discs
    ((SELECT id FROM categories WHERE slug = 'music-discs'), 'CT-MD-001', 'Rainy Day Piano', 'C-Synth Collective', '180g heavyweight vinyl LP featuring soft solo piano pieces for calm, rainy afternoons.', 34.99, 12, '/images/midnight-vinyl.png'),
    ((SELECT id FROM categories WHERE slug = 'music-discs'), 'CT-MD-002', 'Morning Acoustic LP', 'Rina Note', 'Warm acoustic guitar and indie folk tracks pressed on a 12-inch vinyl record.', 16.99, 20, '/images/nether-cd.png'),
    ((SELECT id FROM categories WHERE slug = 'music-discs'), 'CT-MD-003', 'Coffee Shop Lo-Fi Vinyl', 'Lute & Reed', 'Mellow beats and gentle cafe ambiance pressed on vinyl, ideal for studying or working.', 28.50, 7, '/images/village-vinyl.png'),

    -- Pixel Stationery
    ((SELECT id FROM categories WHERE slug = 'pixel-stationery'), 'CT-PS-001', 'Hardcover Grid Notebook', 'CraftingTable Press', 'A5 dot-grid hardcover notebook with 192 thick pages, ribbon marker, and flat-lay binding.', 14.00, 40, '/images/emerald-notebook.png'),
    ((SELECT id FROM categories WHERE slug = 'pixel-stationery'), 'CT-PS-002', 'Everyday Gel Pen Set', 'NibCraft', 'Smooth-writing 0.5 mm quick-dry gel pens in everyday dark and accent ink colors.', 22.75, 15, '/images/voxel-pen-set.png'),
    ((SELECT id FROM categories WHERE slug = 'pixel-stationery'), 'CT-PS-003', 'Pastel Sticky Note & Sticker Pack', 'Pixel Goods', 'Assorted pastel sticky notes and waterproof vinyl stickers sized for notebooks and planners.', 9.99, 55, '/images/sticker-pack.png'),

    -- Block Sets & Toys
    ((SELECT id FROM categories WHERE slug = 'block-sets-toys'), 'CT-BT-001', 'Cozy Cabin Build Set', 'CubeForge', '640-piece modular snap-fit cabin building kit complete with roof, porch, and base plate.', 49.99, 6, '/images/portal-set.png'),
    ((SELECT id FROM categories WHERE slug = 'block-sets-toys'), 'CT-BT-002', 'Monopoly Game', 'Tabletop Guild', 'Classic property-trading board game for 2 to 6 players with game board, tokens, cards, and dice.', 39.50, 11, '/images/board-game.png'),
    ((SELECT id FROM categories WHERE slug = 'block-sets-toys'), 'CT-BT-003', 'Mini Wooden Desk Figurine', 'MiniBlock Co.', 'Compact 14 cm natural wood desk figurine with smooth matte finish and gift box.', 27.00, 4, '/images/golem-figure.png'),

    -- Desk Gear & Gifts
    ((SELECT id FROM categories WHERE slug = 'desk-gear-gifts'), 'CT-DG-001', 'Warm LED Cube Desk Lamp', 'LumenBlock', 'USB-C rechargeable warm amber LED cube lamp with 3-level touch dimming.', 32.00, 14, '/images/glowstone-lamp.png'),
    ((SELECT id FROM categories WHERE slug = 'desk-gear-gifts'), 'CT-DG-002', 'Wooden Pen & Phone Stand', 'FlatPixel', 'Compact natural wood desk organizer with angled phone slot and vertical pen holders.', 24.50, 22, '/images/desk-mat.png'),
    ((SELECT id FROM categories WHERE slug = 'desk-gear-gifts'), 'CT-DG-003', 'Ceramic Crafting Mug', 'KilnWorks', '350 ml matte stoneware mug with a sturdy handle, safe for dishwasher and microwave.', 13.50, 30, '/images/crafting-mug.png')
ON CONFLICT (sku) DO NOTHING;
