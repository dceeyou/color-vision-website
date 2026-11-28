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
// 3. REGISTER 8 HOMEPAGE SECTION BLOCK TYPES IN PHP
// -----------------------------------------------------------------------------
add_action('init', function () {
    $homepage_blocks = [
        'home-hero'         => 'Hero Section',
        'home-marquee'      => 'Marquee Ticker Section',
        'home-services'     => 'Services Showcase Section',
        'home-work'         => 'Selected Work Portfolio Section',
        'home-process'      => 'Process Methodology Section',
        'home-about'        => 'About Studio Statement Section',
        'home-testimonials' => 'Client Testimonials Section',
        'home-faq'          => 'FAQ Section',
    ];

    foreach ($homepage_blocks as $slug => $label) {
        register_block_type("colorvision/{$slug}", [
            'api_version'     => 2,
            'category'        => 'color-vision-homepage',
            'render_callback' => '__return_empty_string', // Headless: Next.js handles rendering
        ]);
    }
});

// -----------------------------------------------------------------------------
// 4. PARSE & NORMALIZE HOMEPAGE BLOCKS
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

    foreach ($raw_blocks as $index => $block) {
        $block_name = $block['blockName'];
        if (!$block_name || strpos($block_name, 'colorvision/home-') !== 0) {
            continue;
        }

        $section_slug = str_replace('colorvision/home-', '', $block_name);
        $attrs = $block['attrs'] ?: [];
        $block_id = !empty($attrs['id']) ? $attrs['id'] : "home-sec-{$section_slug}-{$index}";
        $is_enabled = !isset($attrs['isEnabled']) || !empty($attrs['isEnabled']);

        $formatted_sections[] = [
            'id'        => $block_id,
            'section'   => $section_slug,
            'isEnabled' => $is_enabled,
            'data'      => $attrs,
        ];
    }

    return $formatted_sections;
}

// -----------------------------------------------------------------------------
// 5. REST API & GRAPHQL EXPOSURE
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
