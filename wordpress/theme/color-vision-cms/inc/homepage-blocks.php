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
        wp_localize_script('color-vision-homepage-blocks', 'cvHomeBlocksConfig', [
            'adminUrl' => trailingslashit(admin_url()),
        ]);
    }
});

// -----------------------------------------------------------------------------
// 3. REGISTER 8 HOMEPAGE SECTION BLOCK TYPES IN PHP WITH ATTRIBUTES & DEFAULTS
// -----------------------------------------------------------------------------
function color_vision_get_highlight_attrs($default_before = '', $default_highlight = '', $default_after = '', $default_style = 'text-color-underline') {
    return [
        'headingTextBefore' => ['type' => 'string', 'default' => $default_before],
        'highlightedText'   => ['type' => 'string', 'default' => $default_highlight],
        'headingTextAfter'  => ['type' => 'string', 'default' => $default_after],
        'highlightStyle'    => ['type' => 'string', 'default' => $default_style],
        'highlightColor'    => ['type' => 'string', 'default' => '#FF5108'],
        'enableUnderline'   => ['type' => 'boolean', 'default' => true],
        'underlineColor'    => ['type' => 'string', 'default' => '#FF5108'],
    ];
}

function color_vision_get_homepage_block_definitions() {
    return [
        'home-hero' => [
            'label' => 'Hero Section',
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-hero'],
                'eyebrow' => ['type' => 'string', 'default' => 'CREATIVE DESIGN TEAM · SRI LANKA'],
                'headingLine1' => ['type' => 'string', 'default' => 'WE TRANSFORM'],
                'headingLine2' => ['type' => 'string', 'default' => 'IDEAS INTO'],
                'headingHighlight' => ['type' => 'string', 'default' => 'EXPERIENCES.'],
                'description' => ['type' => 'string', 'default' => 'We combine creative thinking, thoughtful design and AI-powered solutions to transform ideas into meaningful digital experiences — helping businesses move forward faster.'],
                'primaryCtaLabel' => ['type' => 'string', 'default' => 'VIEW OUR WORK →'],
                'primaryCtaUrl' => ['type' => 'string', 'default' => '#work'],
                'secondaryCtaLabel' => ['type' => 'string', 'default' => 'START A PROJECT →'],
                'secondaryCtaUrl' => ['type' => 'string', 'default' => '/contact'],
            ], color_vision_get_highlight_attrs('WE TRANSFORM IDEAS INTO', 'EXPERIENCES.', '')),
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
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-services'],
                'eyebrow' => ['type' => 'string', 'default' => 'WHAT WE DO'],
                'heading' => ['type' => 'string', 'default' => 'Capabilities built for clarity and impact'],
                'description' => ['type' => 'string', 'default' => 'We bring brands and digital experiences to life through thoughtful product design and distinctive visual identities. Every solution is shaped around your goals, your audience and the value you want to create.'],
                'ctaLabel' => ['type' => 'string', 'default' => 'EXPLORE ALL SERVICES'],
                'ctaUrl' => ['type' => 'string', 'default' => '/services'],
            ], color_vision_get_highlight_attrs('Capabilities built for', 'clarity and impact', '')),
        ],
        'home-work' => [
            'label' => 'Selected Work Portfolio Section',
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-work'],
                'eyebrow' => ['type' => 'string', 'default' => 'SELECTED WORK'],
                'heading' => ['type' => 'string', 'default' => 'Purposeful design across brands & products'],
                'description' => ['type' => 'string', 'default' => 'Every project starts with a different challenge. Some need a stronger identity. Some need a simpler digital experience. Others need a completely new way to communicate.'],
                'ctaLabel' => ['type' => 'string', 'default' => 'START A PROJECT'],
                'ctaUrl' => ['type' => 'string', 'default' => '/contact'],
            ], color_vision_get_highlight_attrs('Purposeful design across', 'brands & products', '')),
        ],
        'home-process' => [
            'label' => 'Process Methodology Section',
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-process'],
                'eyebrow' => ['type' => 'string', 'default' => 'OUR PROCESS'],
                'heading' => ['type' => 'string', 'default' => 'A disciplined path from problem to product'],
                'description' => ['type' => 'string', 'default' => 'From understanding the challenge to delivering the final experience, we combine strategic human thinking with intelligent tools to accelerate exploration, streamline iterations and ensure meaningful outcomes.'],
            ], color_vision_get_highlight_attrs('A disciplined path from', 'problem to product', '')),
        ],
        'home-about' => [
            'label' => 'About Studio Statement Section',
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-about'],
                'eyebrow' => ['type' => 'string', 'default' => 'ABOUT COLOR VISION'],
                'heading' => ['type' => 'string', 'default' => 'We turn ideas into clear, meaningful experiences.'],
                'description' => ['type' => 'string', 'default' => 'At Color Vision, we believe great design comes from the right balance of human insight, creative thinking and technology. We embrace AI-powered tools and modern workflows to accelerate exploration, improve efficiency and help our clients turn ideas into meaningful outcomes.'],
                'secondaryDescription' => ['type' => 'string', 'default' => "By combining design expertise with intelligent solutions, we reduce unnecessary complexity and give businesses more time to focus on what matters."],
                'ctaLabel' => ['type' => 'string', 'default' => "LET'S TALK ABOUT YOUR PROJECT"],
                'ctaUrl' => ['type' => 'string', 'default' => '/contact'],
            ], color_vision_get_highlight_attrs('We turn ideas into clear,', 'meaningful', 'experiences.', 'text-color-underline')),
        ],
        'home-testimonials' => [
            'label' => 'Client Testimonials Section',
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-testimonials'],
                'eyebrow' => ['type' => 'string', 'default' => 'CLIENT PERSPECTIVES'],
                'heading' => ['type' => 'string', 'default' => 'What clients say about collaborating with Color Vision'],
                'description' => ['type' => 'string', 'default' => 'Good work starts with a strong collaboration. We value clear communication, thoughtful ideas, and lasting relationships built through every project.'],
            ], color_vision_get_highlight_attrs('What clients say about collaborating with', 'Color Vision', '')),
        ],
        'home-faq' => [
            'label' => 'FAQ Section',
            'attributes' => array_merge([
                'isEnabled' => ['type' => 'boolean', 'default' => true],
                'id' => ['type' => 'string', 'default' => 'home-sec-faq'],
                'eyebrow' => ['type' => 'string', 'default' => 'GOOD TO KNOW / FAQ'],
                'heading' => ['type' => 'string', 'default' => 'Frequently Asked Questions'],
                'description' => ['type' => 'string', 'default' => 'Have questions about working with Color Vision? Find answers to some of the things clients commonly ask before starting a project.'],
            ], color_vision_get_highlight_attrs('Frequently Asked', 'Questions', '')),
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

        // Keep enableUnderline strictly derived from the selected Highlight Appearance
        if (isset($merged_attrs['highlightStyle'])) {
            $merged_attrs['enableUnderline'] = ($merged_attrs['highlightStyle'] === 'text-color-underline');
        }

        // Normalize /contact-us legacy URL to canonical /contact destination
        if (isset($merged_attrs['secondaryCtaUrl']) && $merged_attrs['secondaryCtaUrl'] === '/contact-us') {
            $merged_attrs['secondaryCtaUrl'] = '/contact';
        }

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
                'headingTextBefore' => 'hero_heading_before',
                'highlightedText'   => 'hero_highlighted_text',
                'headingTextAfter'  => 'hero_heading_after',
                'highlightStyle'    => 'hero_highlight_style',
                'highlightColor'    => 'hero_highlight_color',
                'underlineColor'    => 'hero_underline_color',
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
            $resolved_style = isset($attrs['highlightStyle']) ? $attrs['highlightStyle'] : 'text-color-underline';
            update_post_meta($post_id, 'hero_enable_underline', $resolved_style === 'text-color-underline' ? '1' : '0');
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
            if (isset($attrs['headingTextBefore'])) {
                update_post_meta($post_id, 'about_heading_before', sanitize_text_field($attrs['headingTextBefore']));
            }
            if (isset($attrs['highlightedText'])) {
                update_post_meta($post_id, 'about_highlighted_text', sanitize_text_field($attrs['highlightedText']));
            }
            if (isset($attrs['headingTextAfter'])) {
                update_post_meta($post_id, 'about_heading_after', sanitize_text_field($attrs['headingTextAfter']));
            }
            if (isset($attrs['highlightStyle'])) {
                update_post_meta($post_id, 'about_highlight_style', sanitize_text_field($attrs['highlightStyle']));
            }
            if (isset($attrs['highlightColor'])) {
                update_post_meta($post_id, 'about_highlight_color', sanitize_text_field($attrs['highlightColor']));
            }
            if (isset($attrs['enableUnderline'])) {
                update_post_meta($post_id, 'about_enable_underline', !empty($attrs['enableUnderline']) ? '1' : '0');
            }
            if (isset($attrs['underlineColor'])) {
                update_post_meta($post_id, 'about_underline_color', sanitize_text_field($attrs['underlineColor']));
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
