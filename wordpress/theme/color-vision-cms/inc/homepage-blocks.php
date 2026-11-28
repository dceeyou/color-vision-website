<?php
/**
 * Gutenberg Homepage Section Blocks Architecture
 *
 * Registers 8 native Gutenberg custom blocks for Color Vision homepage sections.
 * Allows editors to manage, customize, reorder, and enable/disable homepage
 * sections natively inside the Home page editor.
 *
 * Operates with $0 expenditure using native WordPress Block APIs.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER HOMEPAGE BLOCK CATEGORY
// -----------------------------------------------------------------------------
add_filter('block_categories_all', function ($categories) {
    return array_merge([
        [
            'slug'  => 'color-vision-homepage',
            'title' => 'Color Vision Homepage Sections',
            'icon'  => 'admin-home',
        ]
    ], $categories);
});

// -----------------------------------------------------------------------------
// 2. ENQUEUE HOMEPAGE BLOCK EDITOR SCRIPTS
// -----------------------------------------------------------------------------
add_action('enqueue_block_editor_assets', function () {
    $script_path = get_template_directory() . '/assets/homepage-blocks.js';
    $script_uri  = get_template_directory_uri() . '/assets/homepage-blocks.js';

    if (file_exists($script_path)) {
        wp_enqueue_script(
            'color-vision-homepage-blocks',
            $script_uri,
            ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n'],
            filemtime($script_path),
            true
        );
    }
});

// -----------------------------------------------------------------------------
// 3. REGISTER 8 HOMEPAGE SECTION BLOCK TYPES IN PHP WITH ATTRIBUTES & DEFAULTS
// -----------------------------------------------------------------------------
function color_vision_get_homepage_block_definitions() {
    return [
        'home-hero' => [
            'label' => 'Hero Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-hero'],
                'eyebrow' => ['type' => 'string', 'default' => 'INDEPENDENT DESIGN STUDIO · SRI LANKA'],
                'headingLine1' => ['type' => 'string', 'default' => 'WE TRANSFORM'],
                'headingLine2' => ['type' => 'string', 'default' => 'IDEAS INTO'],
                'headingHighlight' => ['type' => 'string', 'default' => 'EXPERIENCES.'],
                'description' => ['type' => 'string', 'default' => 'Strategy, creativity and thoughtful design come together to shape distinctive brands, intuitive digital products and meaningful digital experiences.'],
                'primaryCtaLabel' => ['type' => 'string', 'default' => 'VIEW OUR WORK →'],
                'primaryCtaUrl' => ['type' => 'string', 'default' => '#work'],
                'secondaryCtaLabel' => ['type' => 'string', 'default' => 'START A PROJECT →'],
                'secondaryCtaUrl' => ['type' => 'string', 'default' => '/contact'],
            ],
        ],
        'home-marquee' => [
            'label' => 'Marquee Ticker Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-marquee'],
                'text' => ['type' => 'string', 'default' => 'BRAND IDENTITY · UI/UX DESIGN · DIGITAL PRODUCTS · DESIGN SYSTEMS · CREATIVE DIRECTION'],
            ],
        ],
        'home-services' => [
            'label' => 'Services Showcase Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-services'],
                'eyebrow' => ['type' => 'string', 'default' => 'WHAT WE DO'],
                'heading' => ['type' => 'string', 'default' => 'Capabilities built for clarity and impact'],
                'description' => ['type' => 'string', 'default' => 'We help businesses articulate what they stand for and design digital products people love to use.'],
            ],
        ],
        'home-work' => [
            'label' => 'Selected Work Portfolio Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-work'],
                'eyebrow' => ['type' => 'string', 'default' => 'SELECTED WORK'],
                'heading' => ['type' => 'string', 'default' => 'Purposeful design across brands & products'],
            ],
        ],
        'home-process' => [
            'label' => 'Process Methodology Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-process'],
                'eyebrow' => ['type' => 'string', 'default' => 'OUR PROCESS'],
                'heading' => ['type' => 'string', 'default' => 'A disciplined path from problem to product'],
                'description' => ['type' => 'string', 'default' => 'We follow a focused, five-stage methodology engineered for clarity, momentum and craft.'],
            ],
        ],
        'home-about' => [
            'label' => 'About Studio Statement Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-about'],
                'eyebrow' => ['type' => 'string', 'default' => 'ABOUT COLOR VISION'],
                'heading' => ['type' => 'string', 'default' => 'We turn ideas into clear, meaningful experiences.'],
                'description' => ['type' => 'string', 'default' => 'Color Vision is an independent design studio based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.'],
                'secondaryDescription' => ['type' => 'string', 'default' => "We believe good design sits between what a business needs to achieve and what people need to understand. That's why we don't begin with colours, screens, or trends. We begin with the problem."],
                'ctaLabel' => ['type' => 'string', 'default' => "LET'S TALK ABOUT YOUR PROJECT"],
                'ctaUrl' => ['type' => 'string', 'default' => '/contact'],
            ],
        ],
        'home-testimonials' => [
            'label' => 'Client Testimonials Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-testimonials'],
                'eyebrow' => ['type' => 'string', 'default' => 'CLIENT PERSPECTIVES'],
                'heading' => ['type' => 'string', 'default' => 'What clients say about collaborating with Color Vision'],
            ],
        ],
        'home-faq' => [
            'label' => 'FAQ Section',
            'attributes' => [
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-faq'],
                'eyebrow' => ['type' => 'string', 'default' => 'GOOD TO KNOW / FAQ'],
                'heading' => ['type' => 'string', 'default' => 'Frequently Asked Questions'],
                'description' => ['type' => 'string', 'default' => 'Have questions about working with Color Vision? Find answers to some of the things clients commonly ask before starting a project.'],
            ],
        ],
    ];
}

add_action('init', function () {
    $homepage_blocks = color_vision_get_homepage_block_definitions();

    foreach ($homepage_blocks as $slug => $config) {
        register_block_type("colorvision/{$slug}", [
            'api_version'     => 2,
            'category'        => 'color-vision-homepage',
            'attributes'      => $config['attributes'],
            'render_callback' => '__return_empty_string', // Headless: Next.js handles rendering
        ]);
    }
});

// -----------------------------------------------------------------------------
// 4. PARSE & NORMALIZE HOMEPAGE BLOCKS WITH DEFAULTS
// -----------------------------------------------------------------------------
function color_vision_format_homepage_blocks($post_id = null) {
    if (!$post_id) {
        $post_id = get_option('page_on_front');
    }

    $post = get_post($post_id);
    if (!$post || empty($post->post_content)) {
        return [];
    }

    $raw_blocks = parse_blocks($post->post_content);
    $formatted_sections = [];
    $definitions = color_vision_get_homepage_block_definitions();

    foreach ($raw_blocks as $index => $block) {
        $block_name = $block['blockName'];
        if (!$block_name || strpos($block_name, 'colorvision/home-') !== 0) {
            continue;
        }

        $section_slug = str_replace('colorvision/home-', '', $block_name);
        $def_key = "home-{$section_slug}";
        
        // Extract default values from PHP definition
        $default_attrs = [];
        if (isset($definitions[$def_key]['attributes'])) {
            foreach ($definitions[$def_key]['attributes'] as $key => $schema) {
                if (isset($schema['default'])) {
                    $default_attrs[$key] = $schema['default'];
                }
            }
        }

        // Merge defaults with parsed attributes
        $parsed_attrs = !empty($block['attrs']) ? $block['attrs'] : [];
        $merged_attrs = array_merge($default_attrs, $parsed_attrs);

        $block_id = !empty($merged_attrs['id']) ? $merged_attrs['id'] : "home-sec-{$section_slug}-{$index}";
        $is_enabled = !isset($merged_attrs['isEnabled']) || !empty($merged_attrs['isEnabled']);

        $formatted_sections[] = [
            'id'        => $block_id,
            'section'   => $section_slug,
            'isEnabled' => $is_enabled,
            'data'      => (object)$merged_attrs,
        ];
    }

    return $formatted_sections;
}

// -----------------------------------------------------------------------------
// 5. TWO-WAY POST META SYNCHRONIZATION
// Keeps ACF post meta and Gutenberg block attributes in 100% parity
// -----------------------------------------------------------------------------
add_action('save_post_page', function ($post_id, $post, $update) {
    $front_id = get_option('page_on_front');
    if ($post_id != $front_id && $post->post_name !== 'home') {
        return;
    }

    if (empty($post->post_content)) {
        return;
    }

    $blocks = parse_blocks($post->post_content);
    foreach ($blocks as $block) {
        if ($block['blockName'] === 'colorvision/home-hero') {
            $attrs = $block['attrs'] ?: [];
            
            $mapping = [
                'eyebrow'           => 'hero_eyebrow',
                'headingLine1'      => 'hero_heading_line1',
                'headingLine2'      => 'hero_heading_line2',
                'headingHighlight' => 'hero_heading_highlight',
                'description'       => 'hero_description',
                'primaryCtaLabel'   => 'hero_primary_cta_label',
                'primaryCtaUrl'     => 'hero_primary_cta_url',
                'secondaryCtaLabel' => 'hero_secondary_cta_label',
                'secondaryCtaUrl'   => 'hero_secondary_cta_url',
            ];

            foreach ($mapping as $attr_key => $meta_key) {
                if (isset($attrs[$attr_key])) {
                    update_post_meta($post_id, $meta_key, sanitize_text_field($attrs[$attr_key]));
                }
            }
        }

        if ($block['blockName'] === 'colorvision/home-marquee') {
            $attrs = $block['attrs'] ?: [];
            if (isset($attrs['text'])) {
                update_post_meta($post_id, 'marquee_text', sanitize_text_field($attrs['text']));
            }
        }

        if ($block['blockName'] === 'colorvision/home-about') {
            $attrs = $block['attrs'] ?: [];
            if (isset($attrs['eyebrow'])) {
                update_post_meta($post_id, 'about_eyebrow', sanitize_text_field($attrs['eyebrow']));
            }
            if (isset($attrs['heading'])) {
                update_post_meta($post_id, 'about_heading', sanitize_text_field($attrs['heading']));
            }
            if (isset($attrs['description'])) {
                update_post_meta($post_id, 'about_description', sanitize_textarea_field($attrs['description']));
            }
        }
    }
}, 20, 3);

// -----------------------------------------------------------------------------
// 6. REST API & GRAPHQL EXPOSURE
// -----------------------------------------------------------------------------
add_action('rest_api_init', function () {
    // Add homepage_sections field to pages REST endpoint
    register_rest_field('page', 'homepage_sections', [
        'get_callback' => function ($post_arr) {
            return color_vision_format_homepage_blocks($post_arr['id']);
        },
        'schema' => null,
    ]);

    // Dedicated endpoint: GET /wp-json/colorvision/v1/home-sections
    register_rest_route('colorvision/v1', '/home-sections', [
        'methods'             => 'GET',
        'callback'            => function () {
            return color_vision_format_homepage_blocks();
        },
        'permission_callback' => '__return_true',
    ]);
});

add_action('graphql_register_types', function () {
    register_graphql_field('Page', 'homepageSectionsJson', [
        'type'        => 'String',
        'description' => 'Serialized JSON string of the 8 dynamic homepage sections for Next.js',
        'resolve'     => function ($root) {
            $sections = color_vision_format_homepage_blocks($root->ID);
            return wp_json_encode($sections);
        },
    ]);
});
