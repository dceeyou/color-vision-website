<?php
/**
 * Gutenberg About Us Section Blocks Architecture
 *
 * Registers 6 native Gutenberg custom blocks for Color Vision About Us page:
 * 1. Intro & Hero (with Highlighted Heading & CTAs)
 * 2. Studio Story (with Story Heading, Highlight & Paragraphs)
 * 3. Studio Philosophy (with 4 Principles)
 * 4. Founder Profile (Name, Role, Location, Experience, Bio, Portrait)
 * 5. Founder Design Philosophy Quote
 * 6. Closing Call to Action
 *
 * Features bidirectional synchronization between Gutenberg blocks and ACF postmeta.
 * Operates with $0 expenditure using native WordPress Block APIs.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER ABOUT PAGE BLOCK CATEGORY
// -----------------------------------------------------------------------------
add_filter('block_categories_all', function ($categories) {
    return array_merge([
        [
            'slug'  => 'color-vision-about',
            'title' => 'Color Vision About Page',
            'icon'  => 'admin-users',
        ]
    ], $categories);
});

// -----------------------------------------------------------------------------
// 2. ENQUEUE ABOUT PAGE BLOCK EDITOR SCRIPTS
// -----------------------------------------------------------------------------
add_action('enqueue_block_editor_assets', function () {
    $script_path = get_template_directory() . '/assets/about-blocks.js';
    $script_uri  = get_template_directory_uri() . '/assets/about-blocks.js';

    if (file_exists($script_path)) {
        wp_enqueue_script(
            'color-vision-about-blocks',
            $script_uri,
            ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n'],
            filemtime($script_path),
            true
        );
    }
});

// -----------------------------------------------------------------------------
// 3. REGISTER 6 ABOUT US BLOCK TYPES IN PHP
// -----------------------------------------------------------------------------
function color_vision_get_about_block_definitions() {
    return [
        'about-hero' => [
            'label' => 'About Intro & Hero',
            'attributes' => [
                'isEnabled'         => ['type' => 'boolean', 'default' => true],
                'id'                => ['type' => 'string', 'default' => 'about-sec-hero'],
                'eyebrow'           => ['type' => 'string', 'default' => 'ABOUT COLOR VISION'],
                'headingLine1'      => ['type' => 'string', 'default' => 'Design with purpose.'],
                'headingLine2'      => ['type' => 'string', 'default' => 'Create with intention.'],
                'description'       => ['type' => 'string', 'default' => 'Color Vision brings together creative thinking, professional design expertise and intelligent workflows to create meaningful digital experiences and distinctive brand identities.'],
                'primaryCtaLabel'   => ['type' => 'string', 'default' => 'EXPLORE OUR STORY'],
                'primaryCtaUrl'     => ['type' => 'string', 'default' => '#story'],
                'secondaryCtaLabel' => ['type' => 'string', 'default' => 'MEET THE FOUNDER'],
                'secondaryCtaUrl'   => ['type' => 'string', 'default' => '#founder'],
                'headingTextBefore' => ['type' => 'string', 'default' => 'Design with purpose.'],
                'highlightedText'   => ['type' => 'string', 'default' => 'Create with intention.'],
                'headingTextAfter'  => ['type' => 'string', 'default' => ''],
                'highlightStyle'    => ['type' => 'string', 'default' => 'text-color-underline'],
                'highlightColor'    => ['type' => 'string', 'default' => '#FF5108'],
                'enableUnderline'   => ['type' => 'boolean', 'default' => true],
                'underlineColor'    => ['type' => 'string', 'default' => '#FF5108'],
            ],
        ],
        'about-story' => [
            'label' => 'Studio Story',
            'attributes' => [
                'isEnabled'          => ['type' => 'boolean', 'default' => true],
                'id'                 => ['type' => 'string', 'default' => 'about-sec-story'],
                'eyebrow'            => ['type' => 'string', 'default' => 'OUR STORY'],
                'heading'            => ['type' => 'string', 'default' => 'How We Started — And Why'],
                'highlightStatement' => ['type' => 'string', 'default' => 'Color Vision was built on a simple conviction: design is not decoration. It is the bridge between a business and the people it serves.'],
                'paragraphs'         => ['type' => 'string', 'default' => "Founded in Sri Lanka, Color Vision was built on a simple conviction: design is not what something looks like in isolation. It is how clearly an idea is understood, how naturally an interface responds, and how deeply a brand resonates in the real world.\n\nWe deliberately keep our studio focused and collaborative. We partner with ambitious founders, established businesses, and engineering-driven teams to turn complex problems into distinct visual identities and high-performing digital products."],
                'headingTextBefore'  => ['type' => 'string', 'default' => 'How We Started —'],
                'highlightedText'    => ['type' => 'string', 'default' => 'And Why'],
                'headingTextAfter'   => ['type' => 'string', 'default' => ''],
                'highlightStyle'     => ['type' => 'string', 'default' => 'text-color-underline'],
                'highlightColor'     => ['type' => 'string', 'default' => '#FF5108'],
                'enableUnderline'    => ['type' => 'boolean', 'default' => true],
                'underlineColor'     => ['type' => 'string', 'default' => '#FF5108'],
            ],
        ],
        'about-philosophy' => [
            'label' => 'Studio Philosophy',
            'attributes' => [
                'isEnabled'          => ['type' => 'boolean', 'default' => true],
                'id'                 => ['type' => 'string', 'default' => 'about-sec-philosophy'],
                'eyebrow'            => ['type' => 'string', 'default' => 'OUR PHILOSOPHY'],
                'heading'            => ['type' => 'string', 'default' => 'Good design begins with good thinking.'],
                'principles'         => ['type' => 'string', 'default' => "01 | PURPOSE BEFORE PIXELS | Understand the problem before deciding what the solution should look like.\n02 | CLARITY OVER COMPLEXITY | Make ideas, interfaces and experiences easier to understand and use.\n03 | PEOPLE AT THE CENTRE | Create meaningful experiences around the needs of real people.\n04 | DETAILS MAKE THE DIFFERENCE | Thoughtful decisions at every level create stronger design outcomes."],
                'headingTextBefore'  => ['type' => 'string', 'default' => 'Good design begins with'],
                'highlightedText'    => ['type' => 'string', 'default' => 'good thinking.'],
                'headingTextAfter'   => ['type' => 'string', 'default' => ''],
                'highlightStyle'     => ['type' => 'string', 'default' => 'text-color-underline'],
                'highlightColor'     => ['type' => 'string', 'default' => '#FF5108'],
                'enableUnderline'    => ['type' => 'boolean', 'default' => true],
                'underlineColor'     => ['type' => 'string', 'default' => '#FF5108'],
            ],
        ],
        'about-founder' => [
            'label' => 'Founder Profile',
            'attributes' => [
                'isEnabled'       => ['type' => 'boolean', 'default' => true],
                'id'              => ['type' => 'string', 'default' => 'about-sec-founder'],
                'eyebrow'         => ['type' => 'string', 'default' => 'THE PERSON BEHIND COLOR VISION'],
                'name'            => ['type' => 'string', 'default' => 'Dilshan Udawatta'],
                'role'            => ['type' => 'string', 'default' => 'Founder & Creative Director'],
                'location'        => ['type' => 'string', 'default' => 'Colombo, Sri Lanka'],
                'bio'             => ['type' => 'string', 'default' => 'Dilshan Udawatta is a designer, creative strategist, and the founder of Color Vision. With over a decade of hands-on experience across digital design, brand development, and interface architecture, he has partnered with ambitious founders, emerging technology startups, and established enterprises across Sri Lanka, Australia, Singapore, and the United Kingdom.'],
                'portraitUrl'     => ['type' => 'string', 'default' => '/founder/dilshan-udawatta.webp'],
                'portraitAlt'     => ['type' => 'string', 'default' => 'Dilshan Udawatta — Founder and Creative Director of Color Vision'],
                'linkedinUrl'     => ['type' => 'string', 'default' => 'https://linkedin.com/in/dilshan-udawatta'],
                'behanceUrl'      => ['type' => 'string', 'default' => 'https://behance.net/dilshanu'],
                'whatsappUrl'     => ['type' => 'string', 'default' => 'https://wa.me/94761428445'],
                'facebookUrl'     => ['type' => 'string', 'default' => ''],
                'instagramUrl'    => ['type' => 'string', 'default' => 'https://instagram.com/dilshan_udawatta'],
                'dribbbleUrl'     => ['type' => 'string', 'default' => 'https://dribbble.com/dilshanu'],
                'websiteUrl'      => ['type' => 'string', 'default' => ''],
            ],
        ],
        'about-quote' => [
            'label' => 'Founder Philosophy Quote',
            'attributes' => [
                'isEnabled'      => ['type' => 'boolean', 'default' => true],
                'id'             => ['type' => 'string', 'default' => 'about-sec-quote'],
                'quoteLine1'     => ['type' => 'string', 'default' => 'Good design is not about'],
                'quoteHighlight' => ['type' => 'string', 'default' => 'decorating an idea.'],
                'quoteLine2'     => ['type' => 'string', 'default' => "It's about making it unmistakably clear."],
                'supportingText' => ['type' => 'string', 'default' => 'Every pixel, word, and interaction either creates clarity or causes confusion. We deliberately choose clarity.'],
            ],
        ],
        'about-cta' => [
            'label' => 'Studio Call to Action',
            'attributes' => [
                'isEnabled'         => ['type' => 'boolean', 'default' => true],
                'id'                => ['type' => 'string', 'default' => 'about-sec-cta'],
                'eyebrow'           => ['type' => 'string', 'default' => "LET'S BUILD SOMETHING"],
                'heading'           => ['type' => 'string', 'default' => 'Have an idea in mind?'],
                'description'       => ['type' => 'string', 'default' => "We'd love to hear what you're working on and explore how we can help."],
                'primaryCtaLabel'   => ['type' => 'string', 'default' => 'START A CONVERSATION'],
                'primaryCtaUrl'     => ['type' => 'string', 'default' => '/contact'],
                'secondaryCtaLabel' => ['type' => 'string', 'default' => 'VIEW OUR WORK'],
                'secondaryCtaUrl'   => ['type' => 'string', 'default' => '/#work'],
                'headingTextBefore' => ['type' => 'string', 'default' => 'Have an idea'],
                'highlightedText'   => ['type' => 'string', 'default' => 'in mind?'],
                'headingTextAfter'  => ['type' => 'string', 'default' => ''],
                'highlightStyle'    => ['type' => 'string', 'default' => 'text-color-underline'],
                'highlightColor'    => ['type' => 'string', 'default' => '#FF5108'],
                'enableUnderline'   => ['type' => 'boolean', 'default' => true],
                'underlineColor'    => ['type' => 'string', 'default' => '#FF5108'],
            ],
        ],
    ];
}

add_action('init', function () {
    $definitions = color_vision_get_about_block_definitions();
    foreach ($definitions as $slug => $def) {
        register_block_type("colorvision/{$slug}", [
            'api_version'     => 2,
            'category'        => 'color-vision-about',
            'attributes'      => $def['attributes'],
            'render_callback' => '__return_empty_string', // Headless Next.js handles rendering
        ]);
    }
});

// -----------------------------------------------------------------------------
// 4. PARSE & FORMAT ABOUT US BLOCKS FOR HEADLESS NEXT.JS
// -----------------------------------------------------------------------------
function color_vision_format_about_blocks($post_id = null) {
    if (!$post_id) {
        $about_page = get_page_by_path('about');
        $post_id = $about_page ? $about_page->ID : 5;
    }

    $post = get_post($post_id);
    $sections = [];

    if ($post && !empty($post->post_content)) {
        $raw_blocks = parse_blocks($post->post_content);
        foreach ($raw_blocks as $block) {
            $name = $block['blockName'];
            if (!$name || strpos($name, 'colorvision/about-') !== 0) {
                continue;
            }
            $slug = str_replace('colorvision/', '', $name);
            $attrs = $block['attrs'] ?: [];
            $sections[] = [
                'slug'       => $slug,
                'isEnabled'  => isset($attrs['isEnabled']) ? (bool) $attrs['isEnabled'] : true,
                'attributes' => $attrs,
            ];
        }
    }

    return $sections;
}

// -----------------------------------------------------------------------------
// 5. BIDIRECTIONAL SYNC: SAVE ABOUT BLOCKS ATTRIBUTES TO POST META
// -----------------------------------------------------------------------------
add_action('save_post_page', function ($post_id, $post, $update) {
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }
    if (wp_is_post_revision($post_id)) {
        return;
    }

    // Only process the About page (ID 5 or slug 'about')
    if ($post->post_name !== 'about' && (int)$post_id !== 5) {
        return;
    }

    if (empty($post->post_content)) {
        return;
    }

    $raw_blocks = parse_blocks($post->post_content);
    foreach ($raw_blocks as $block) {
        $name = $block['blockName'];
        if (!$name || strpos($name, 'colorvision/about-') !== 0) {
            continue;
        }

        $attrs = $block['attrs'] ?: [];

        if ($name === 'colorvision/about-hero') {
            if (isset($attrs['eyebrow'])) update_post_meta($post_id, 'hero_eyebrow', sanitize_text_field($attrs['eyebrow']));
            if (isset($attrs['headingLine1'])) update_post_meta($post_id, 'hero_heading1', sanitize_text_field($attrs['headingLine1']));
            if (isset($attrs['headingLine2'])) update_post_meta($post_id, 'hero_heading2', sanitize_text_field($attrs['headingLine2']));
            if (isset($attrs['description'])) update_post_meta($post_id, 'hero_description', sanitize_textarea_field($attrs['description']));
            if (isset($attrs['primaryCtaLabel'])) update_post_meta($post_id, 'hero_primary_cta_label', sanitize_text_field($attrs['primaryCtaLabel']));
            if (isset($attrs['primaryCtaUrl'])) update_post_meta($post_id, 'hero_primary_cta_url', sanitize_text_field($attrs['primaryCtaUrl']));
            if (isset($attrs['secondaryCtaLabel'])) update_post_meta($post_id, 'hero_secondary_cta_label', sanitize_text_field($attrs['secondaryCtaLabel']));
            if (isset($attrs['secondaryCtaUrl'])) update_post_meta($post_id, 'hero_secondary_cta_url', sanitize_text_field($attrs['secondaryCtaUrl']));
            if (isset($attrs['headingTextBefore'])) update_post_meta($post_id, 'hero_heading_before', sanitize_text_field($attrs['headingTextBefore']));
            if (isset($attrs['highlightedText'])) update_post_meta($post_id, 'hero_highlighted_text', sanitize_text_field($attrs['highlightedText']));
            if (isset($attrs['headingTextAfter'])) update_post_meta($post_id, 'hero_heading_after', sanitize_text_field($attrs['headingTextAfter']));
            if (isset($attrs['highlightStyle'])) update_post_meta($post_id, 'hero_highlight_style', sanitize_text_field($attrs['highlightStyle']));
            if (isset($attrs['highlightColor'])) update_post_meta($post_id, 'hero_highlight_color', sanitize_text_field($attrs['highlightColor']));
            if (isset($attrs['underlineColor'])) update_post_meta($post_id, 'hero_underline_color', sanitize_text_field($attrs['underlineColor']));
            if (isset($attrs['enableUnderline'])) update_post_meta($post_id, 'hero_enable_underline', !empty($attrs['enableUnderline']) ? '1' : '0');
        }

        if ($name === 'colorvision/about-story') {
            if (isset($attrs['heading'])) update_post_meta($post_id, 'story_heading', sanitize_text_field($attrs['heading']));
            if (isset($attrs['highlightStatement'])) update_post_meta($post_id, 'story_highlight', sanitize_textarea_field($attrs['highlightStatement']));
            if (isset($attrs['paragraphs'])) update_post_meta($post_id, 'story_paragraphs', sanitize_textarea_field($attrs['paragraphs']));
            if (isset($attrs['headingTextBefore'])) update_post_meta($post_id, 'story_heading_before', sanitize_text_field($attrs['headingTextBefore']));
            if (isset($attrs['highlightedText'])) update_post_meta($post_id, 'story_highlighted_text', sanitize_text_field($attrs['highlightedText']));
            if (isset($attrs['headingTextAfter'])) update_post_meta($post_id, 'story_heading_after', sanitize_text_field($attrs['headingTextAfter']));
        }

        if ($name === 'colorvision/about-founder') {
            if (isset($attrs['name'])) update_post_meta($post_id, 'founder_name', sanitize_text_field($attrs['name']));
            if (isset($attrs['role'])) update_post_meta($post_id, 'founder_role', sanitize_text_field($attrs['role']));
            if (isset($attrs['location'])) update_post_meta($post_id, 'founder_location', sanitize_text_field($attrs['location']));
            if (isset($attrs['bio'])) update_post_meta($post_id, 'founder_bio', wp_kses_post($attrs['bio']));
            if (isset($attrs['portraitUrl'])) update_post_meta($post_id, 'founder_portrait_url', esc_url_raw($attrs['portraitUrl']));
            if (isset($attrs['linkedinUrl'])) update_post_meta($post_id, 'founder_linkedin', esc_url_raw($attrs['linkedinUrl']));
            if (isset($attrs['behanceUrl'])) update_post_meta($post_id, 'founder_behance', esc_url_raw($attrs['behanceUrl']));
            if (isset($attrs['whatsappUrl'])) update_post_meta($post_id, 'founder_whatsapp', esc_url_raw($attrs['whatsappUrl']));
            if (isset($attrs['facebookUrl'])) update_post_meta($post_id, 'founder_facebook', esc_url_raw($attrs['facebookUrl']));
            if (isset($attrs['instagramUrl'])) update_post_meta($post_id, 'founder_instagram', esc_url_raw($attrs['instagramUrl']));
            if (isset($attrs['dribbbleUrl'])) update_post_meta($post_id, 'founder_dribbble', esc_url_raw($attrs['dribbbleUrl']));
            if (isset($attrs['websiteUrl'])) update_post_meta($post_id, 'founder_website', esc_url_raw($attrs['websiteUrl']));
        }

        if ($name === 'colorvision/about-quote') {
            if (isset($attrs['quoteLine1'])) update_post_meta($post_id, 'founder_quote_line1', sanitize_text_field($attrs['quoteLine1']));
            if (isset($attrs['quoteHighlight'])) update_post_meta($post_id, 'founder_quote_highlight', sanitize_text_field($attrs['quoteHighlight']));
            if (isset($attrs['quoteLine2'])) update_post_meta($post_id, 'founder_quote_line2', sanitize_text_field($attrs['quoteLine2']));
            if (isset($attrs['supportingText'])) update_post_meta($post_id, 'founder_quote_supporting', sanitize_textarea_field($attrs['supportingText']));
        }

        if ($name === 'colorvision/about-philosophy') {
            if (isset($attrs['eyebrow'])) update_post_meta($post_id, 'philosophy_eyebrow', sanitize_text_field($attrs['eyebrow']));
            if (isset($attrs['heading'])) update_post_meta($post_id, 'philosophy_heading', sanitize_text_field($attrs['heading']));
            if (isset($attrs['principles'])) update_post_meta($post_id, 'philosophy_principles', sanitize_textarea_field($attrs['principles']));
            if (isset($attrs['headingTextBefore'])) update_post_meta($post_id, 'philosophy_heading_before', sanitize_text_field($attrs['headingTextBefore']));
            if (isset($attrs['highlightedText'])) update_post_meta($post_id, 'philosophy_highlighted_text', sanitize_text_field($attrs['highlightedText']));
            if (isset($attrs['headingTextAfter'])) update_post_meta($post_id, 'philosophy_heading_after', sanitize_text_field($attrs['headingTextAfter']));
        }

        if ($name === 'colorvision/about-cta') {
            if (isset($attrs['heading'])) update_post_meta($post_id, 'about_cta_heading', sanitize_text_field($attrs['heading']));
            if (isset($attrs['description'])) update_post_meta($post_id, 'about_cta_description', sanitize_textarea_field($attrs['description']));
            if (isset($attrs['primaryCtaLabel'])) update_post_meta($post_id, 'about_cta_label', sanitize_text_field($attrs['primaryCtaLabel']));
            if (isset($attrs['primaryCtaUrl'])) update_post_meta($post_id, 'about_cta_url', sanitize_text_field($attrs['primaryCtaUrl']));
            if (isset($attrs['headingTextBefore'])) update_post_meta($post_id, 'about_cta_heading_before', sanitize_text_field($attrs['headingTextBefore']));
            if (isset($attrs['highlightedText'])) update_post_meta($post_id, 'about_cta_highlighted_text', sanitize_text_field($attrs['highlightedText']));
            if (isset($attrs['headingTextAfter'])) update_post_meta($post_id, 'about_cta_heading_after', sanitize_text_field($attrs['headingTextAfter']));
        }
    }
}, 20, 3);

// -----------------------------------------------------------------------------
// 6. REST API & GRAPHQL EXPOSURE
// -----------------------------------------------------------------------------
add_action('rest_api_init', function () {
    register_rest_field('page', 'about_sections', [
        'get_callback' => function ($post_arr) {
            return color_vision_format_about_blocks($post_arr['id']);
        },
        'schema' => null,
    ]);

    register_rest_route('colorvision/v1', '/about-sections', [
        'methods'             => 'GET',
        'callback'            => function () {
            return color_vision_format_about_blocks();
        },
        'permission_callback' => '__return_true',
    ]);
});

add_action('graphql_register_types', function () {
    register_graphql_field('Page', 'aboutSectionsJson', [
        'type'        => 'String',
        'description' => 'Serialized JSON string of the 6 dynamic About Us sections for Next.js',
        'resolve'     => function ($root) {
            $sections = color_vision_format_about_blocks($root->ID);
            return wp_json_encode($sections);
        },
    ]);
});

// -----------------------------------------------------------------------------
// 7. AUTO-SEED & SAFE PRE-MIGRATION BACKUP (Preserves DB Meta & Populates Canvas)
// -----------------------------------------------------------------------------
add_action('init', function () {
    if (get_option('cv_about_seeded_v1')) {
        return;
    }

    $about_page = get_post(5);
    if (!$about_page) {
        $about_page = get_page_by_path('about');
    }
    if (!$about_page) {
        return;
    }

    // 7A. Store pre-migration backup safely in database options only (never webroot)
    if (!get_option('cv_about_meta_backup')) {
        $meta = get_post_meta($about_page->ID);
        $backup_payload = [
            'backup_created_at' => current_time('mysql'),
            'post_id'           => $about_page->ID,
            'post_title'        => $about_page->post_title,
            'meta'              => $meta,
        ];
        update_option('cv_about_meta_backup', $backup_payload, false);
    }

    // Populate or repair if post_content is currently empty or contains unescaped unicode artifacts or raw p tags
    $has_artifacts = strpos($about_page->post_content, 'u2014') !== false || strpos($about_page->post_content, 'nnWe') !== false || strpos($about_page->post_content, '<p>Dilshan') !== false;
    if (empty(trim($about_page->post_content)) || $has_artifacts) {
        // Read existing postmeta so no database content is lost
        $eyebrow       = get_post_meta($about_page->ID, 'hero_eyebrow', true) ?: 'ABOUT COLOR VISION';
        $h1            = get_post_meta($about_page->ID, 'hero_heading1', true) ?: 'Design with purpose.';
        $h2            = get_post_meta($about_page->ID, 'hero_heading2', true) ?: 'Create with intention.';
        $desc          = get_post_meta($about_page->ID, 'hero_description', true) ?: 'Color Vision brings together creative thinking, professional design expertise and intelligent workflows to create meaningful digital experiences and distinctive brand identities.';
        $story_h       = get_post_meta($about_page->ID, 'story_heading', true) ?: 'How We Started — And Why';
        $story_hl      = get_post_meta($about_page->ID, 'story_highlight', true) ?: 'Color Vision was built on a simple conviction: design is not decoration. It is the bridge between a business and the people it serves.';
        $story_p       = get_post_meta($about_page->ID, 'story_paragraphs', true) ?: "Founded in Sri Lanka, Color Vision was built on a simple conviction: design is not what something looks like in isolation. It is how clearly an idea is understood, how naturally an interface responds, and how deeply a brand resonates in the real world.\n\nWe deliberately keep our studio focused and collaborative. We partner with ambitious founders, established businesses, and engineering-driven teams to turn complex problems into distinct visual identities and high-performing digital products.";
        // Clean any artifacts from meta strings
        $story_h = str_replace(['u2014', '\u2014'], '—', $story_h);
        $story_p = str_replace(['nnWe', '\n\nWe'], "\n\nWe", $story_p);

        $f_name        = get_post_meta($about_page->ID, 'founder_name', true) ?: 'Dilshan Udawatta';
        $f_role        = get_post_meta($about_page->ID, 'founder_role', true) ?: 'Founder & Creative Director';
        $f_loc         = get_post_meta($about_page->ID, 'founder_location', true) ?: 'Colombo, Sri Lanka';
        $f_exp         = get_post_meta($about_page->ID, 'founder_experience_years', true) ?: '8+ Years';
        $f_date        = get_post_meta($about_page->ID, 'founder_founded_date', true) ?: '2024';
        $f_bio_raw     = get_post_meta($about_page->ID, 'founder_bio', true) ?: "Dilshan Udawatta is a designer, creative strategist, and the founder of Color Vision. With over a decade of hands-on experience across digital design, brand development, and interface architecture, he has partnered with ambitious founders, emerging technology startups, and established enterprises across Sri Lanka, Australia, Singapore, and the United Kingdom.";
        $f_bio         = trim(strip_tags($f_bio_raw));
        $q_l1          = get_post_meta($about_page->ID, 'founder_quote_line1', true) ?: 'Good design is not about';
        $q_hl          = get_post_meta($about_page->ID, 'founder_quote_highlight', true) ?: 'decorating an idea.';
        $q_l2          = get_post_meta($about_page->ID, 'founder_quote_line2', true) ?: "It's about making it unmistakably clear.";
        $q_sub         = get_post_meta($about_page->ID, 'founder_quote_supporting', true) ?: 'Every pixel, word, and interaction either creates clarity or causes confusion. We deliberately choose clarity.';

        $hero_attrs = [
            'eyebrow'           => $eyebrow,
            'headingLine1'      => $h1,
            'headingLine2'      => $h2,
            'description'       => $desc,
            'primaryCtaLabel'   => 'EXPLORE OUR STORY',
            'primaryCtaUrl'     => '#story',
            'secondaryCtaLabel' => 'MEET THE FOUNDER',
            'secondaryCtaUrl'   => '#founder',
            'headingTextBefore' => $h1,
            'highlightedText'   => $h2,
            'headingTextAfter'  => '',
            'highlightStyle'    => 'text-color-underline',
            'highlightColor'    => '#FF5108',
            'enableUnderline'   => true,
            'underlineColor'    => '#FF5108',
        ];

        $story_attrs = [
            'eyebrow'            => 'OUR STORY',
            'heading'            => $story_h,
            'highlightStatement' => $story_hl,
            'paragraphs'         => $story_p,
        ];

        $philosophy_attrs = [
            'eyebrow'    => 'OUR PHILOSOPHY',
            'heading'    => 'Good design begins with good thinking.',
            'principles' => "01 | PURPOSE BEFORE PIXELS | Understand the problem before deciding what the solution should look like.\n02 | CLARITY OVER COMPLEXITY | Make ideas, interfaces and experiences easier to understand and use.\n03 | PEOPLE AT THE CENTRE | Create meaningful experiences around the needs of real people.\n04 | DETAILS MAKE THE DIFFERENCE | Thoughtful decisions at every level create stronger design outcomes.",
        ];

        $founder_attrs = [
            'eyebrow'         => 'THE PERSON BEHIND COLOR VISION',
            'name'            => $f_name,
            'role'            => $f_role,
            'location'        => $f_loc,
            'experienceYears' => $f_exp,
            'foundedDate'     => $f_date,
            'bio'             => $f_bio,
            'portraitUrl'     => '/founder/dilshan-udawatta.webp',
            'portraitAlt'     => 'Dilshan Udawatta — Founder and Creative Director of Color Vision',
        ];

        $quote_attrs = [
            'quoteLine1'     => $q_l1,
            'quoteHighlight' => $q_hl,
            'quoteLine2'     => $q_l2,
            'supportingText' => $q_sub,
        ];

        $cta_attrs = [
            'eyebrow'           => "LET'S BUILD SOMETHING",
            'heading'           => 'Have an idea in mind?',
            'description'       => "We'd love to hear what you're working on and explore how we can help.",
            'primaryCtaLabel'   => 'START A CONVERSATION',
            'primaryCtaUrl'     => '/contact',
            'secondaryCtaLabel' => 'VIEW OUR WORK',
            'secondaryCtaUrl'   => '/#work',
        ];

        $json_flags = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE;
        $blocks_markup = '';
        $blocks_markup .= "<!-- wp:colorvision/about-hero " . wp_json_encode($hero_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/about-story " . wp_json_encode($story_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/about-philosophy " . wp_json_encode($philosophy_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/about-founder " . wp_json_encode($founder_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/about-quote " . wp_json_encode($quote_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/about-cta " . wp_json_encode($cta_attrs, $json_flags) . " /-->\n";

        wp_update_post([
            'ID'           => $about_page->ID,
            'post_content' => wp_slash($blocks_markup),
        ]);
    }

    update_option('cv_about_seeded_v1', true, false);
});
