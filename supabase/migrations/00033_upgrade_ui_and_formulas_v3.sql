-- 1. Update website_design_settings table
ALTER TABLE website_design_settings 
ADD COLUMN IF NOT EXISTS header_color text DEFAULT '#ffffff',
ADD COLUMN IF NOT EXISTS sidebar_color text DEFAULT '#ffffff',
ADD COLUMN IF NOT EXISTS heading_color text DEFAULT '#000000',
ADD COLUMN IF NOT EXISTS border_color text DEFAULT '#e2e8f0',
ADD COLUMN IF NOT EXISTS highlight_color text DEFAULT '#3b82f6',
ADD COLUMN IF NOT EXISTS icon_color text DEFAULT '#475569',
ADD COLUMN IF NOT EXISTS link_color text DEFAULT '#2563eb',
ADD COLUMN IF NOT EXISTS notification_color text DEFAULT '#3b82f6',
ADD COLUMN IF NOT EXISTS error_color text DEFAULT '#ef4444',
ADD COLUMN IF NOT EXISTS success_color text DEFAULT '#22c55e',
ADD COLUMN IF NOT EXISTS sidebar_position text DEFAULT 'left',
ADD COLUMN IF NOT EXISTS date_box_style jsonb DEFAULT '{"bgColor": "#f3f4f6", "fontSize": "16px", "borderRadius": "8px", "size": "medium"}'::jsonb,
ADD COLUMN IF NOT EXISTS time_box_style jsonb DEFAULT '{"bgColor": "#f3f4f6", "fontSize": "16px", "borderRadius": "8px", "size": "medium"}'::jsonb,
ADD COLUMN IF NOT EXISTS day_box_style jsonb DEFAULT '{"bgColor": "#f3f4f6", "fontSize": "16px", "borderRadius": "8px", "size": "medium"}'::jsonb;

-- 2. Update profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS theme_mode text DEFAULT 'light';

-- 3. Preload math formulas
DO $$
DECLARE
    math_cat_id uuid;
BEGIN
    SELECT id INTO math_cat_id FROM formula_categories WHERE name = 'Mathematics' LIMIT 1;
    
    IF math_cat_id IS NOT NULL THEN
        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Area of Circle' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Area of Circle', 'πr²', 'Formula to calculate the area of a circle with radius r', 1);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Pythagoras Theorem' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Pythagoras Theorem', 'a² + b² = c²', 'Formula to find the hypotenuse c of a right-angled triangle with sides a and b', 2);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Cube Formula' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Cube Formula', 'a³', 'Formula to find the volume of a cube with side length a', 3);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Quadratic Formula' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Quadratic Formula', 'x = (-b ± √(b² - 4ac)) / 2a', 'Formula to solve quadratic equations of the form ax² + bx + c = 0', 4);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Percentage Formula' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Percentage Formula', '(Part / Total) × 100', 'Formula to find the percentage of a part in a total', 5);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Simple Interest Formula' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Simple Interest Formula', 'I = (P × R × T) / 100', 'Formula to calculate simple interest where P is Principal, R is Rate, and T is Time', 6);
        END IF;

        IF NOT EXISTS (SELECT 1 FROM formulas WHERE title = 'Speed Formula' AND category_id = math_cat_id) THEN
            INSERT INTO formulas (category_id, title, content, explanation, display_order)
            VALUES (math_cat_id, 'Speed Formula', 'Speed = Distance / Time', 'Formula to calculate speed given distance and time', 7);
        END IF;
    END IF;
END $$;
