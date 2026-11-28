<?php
/**
 * Gutenberg Case-Study Block Architecture (Zero-Cost Alternative to ACF Pro Flexible Content)
 *
 * Registers 12 custom Gutenberg blocks for Color Vision portfolio case studies.
 * Parses block comments via parse_blocks() and normalizes them into Next.js CaseStudyBlock[] structures.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER CUSTOM BLOCK CATEGORY
// -----------------------------------------------------------------------------
add_filter('block_categories_all', function ($categories) {
    return array_merge([
        [
            'slug'  => 'color-vision-case-study',
            'title' => 'Color Vision Case Study',
            'icon'  => 'art',
        ]
    ], $categories);
});

// -----------------------------------------------------------------------------
// 2. ENQUEUE BLOCK EDITOR SCRIPT
// -----------------------------------------------------------------------------
add_action('enqueue_block_editor_assets', function () {
    $script_path = get_template_directory() . '/assets/case-study-blocks.js';
    $script_uri  = get_template_directory_uri() . '/assets/case-study-blocks.js';

    if (file_exists($script_path)) {
        wp_enqueue_script(
            'color-vision-case-study-blocks',
            $script_uri,
            ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n'],
            filemtime($script_path),
            true
        );
    }
});

// -----------------------------------------------------------------------------
// 3. REGISTER 12 CASE-STUDY BLOCK TYPES IN PHP
// -----------------------------------------------------------------------------
add_action('init', function () {
    $blocks = [
        'rich-text'        => 'Rich Text',
        'single-image'     => 'Single Image',
        'full-width-image' => 'Full-Width Image',
        'gallery'          => 'Image Gallery',
        'video'            => 'Video Showcase',
        'animation'        => 'Motion & Animation',
        'before-after'     => 'Before / After Comparison',
        'two-column'       => 'Two-Column Content',
        'statistics'       => 'Key Metrics & Statistics',
        'quote'            => 'Pull Quote / Testimonial',
        'project-metadata' => 'Project Metadata Specs',
        'spacer-divider'   => 'Spacer & Architectural Divider',
    ];

    foreach ($blocks as $slug => $label) {
        register_block_type("colorvision/{$slug}", [
            'api_version'     => 2,
            'category'        => 'color-vision-case-study',
            'render_callback' => '__return_empty_string', // Headless: Next.js handles rendering
        ]);
    }
});

// -----------------------------------------------------------------------------
// 4. PARSE & NORMALIZE BLOCKS INTO NEXT.JS CaseStudyBlock[] FORMAT
// -----------------------------------------------------------------------------
function color_vision_format_case_study_blocks($post_id) {
    $post = get_post($post_id);
    if (!$post || empty($post->post_content)) {
        return [];
    }

    $raw_blocks = parse_blocks($post->post_content);
    $formatted_blocks = [];

    foreach ($raw_blocks as $index => $block) {
        $block_name = $block['blockName'];
        if (!$block_name || strpos($block_name, 'colorvision/') !== 0) {
            continue;
        }

        $type_slug = str_replace('colorvision/', '', $block_name);
        $attrs = $block['attrs'] ?: [];
        $block_id = !empty($attrs['id']) ? $attrs['id'] : "block-{$post_id}-{$index}";

        $normalized = color_vision_normalize_block_data($type_slug, $attrs);
        if ($normalized) {
            $formatted_blocks[] = [
                'id'   => $block_id,
                'type' => $normalized['type'],
                'data' => $normalized['data'],
            ];
        }
    }

    return $formatted_blocks;
}

// -----------------------------------------------------------------------------
// 5. BLOCK DATA NORMALIZER (Maps Gutenberg attrs -> Next.js block interfaces)
// -----------------------------------------------------------------------------
function color_vision_normalize_block_data($slug, $attrs) {
    switch ($slug) {
        // 01. Rich Text
        case 'rich-text':
            $content_arr = [];
            if (!empty($attrs['content'])) {
                $content_arr = is_array($attrs['content']) ? $attrs['content'] : explode("\n", $attrs['content']);
            }
            $bullets_arr = [];
            if (!empty($attrs['bullets'])) {
                $bullets_arr = is_array($attrs['bullets']) ? $attrs['bullets'] : explode("\n", $attrs['bullets']);
            }
            return [
                'type' => 'rich_text',
                'data' => [
                    'eyebrow'    => $attrs['eyebrow'] ?? '',
                    'heading'    => $attrs['heading'] ?? '',
                    'subheading' => $attrs['subheading'] ?? '',
                    'content'    => array_values(array_filter(array_map('trim', $content_arr))),
                    'bullets'    => array_values(array_filter(array_map('trim', $bullets_arr))),
                    'alignment'  => $attrs['alignment'] ?? 'left',
                ],
            ];

        // 02. Single Image
        case 'single-image':
            return [
                'type' => 'single_image',
                'data' => [
                    'image' => [
                        'src'         => $attrs['src'] ?? '',
                        'alt'         => $attrs['alt'] ?? 'Project visual presentation',
                        'caption'     => $attrs['caption'] ?? '',
                        'aspectRatio' => $attrs['aspectRatio'] ?? '16/10',
                    ],
                    'widthOption' => $attrs['widthOption'] ?? 'standard',
                    'aspectRatio' => $attrs['aspectRatio'] ?? '16/10',
                ],
            ];

        // 03. Full-Width Image
        case 'full-width-image':
            return [
                'type' => 'full_width_image',
                'data' => [
                    'image' => [
                        'src'     => $attrs['src'] ?? '',
                        'alt'     => $attrs['alt'] ?? 'Full width project visual presentation',
                        'caption' => $attrs['caption'] ?? '',
                    ],
                    'caption'  => $attrs['caption'] ?? '',
                    'parallax' => !empty($attrs['parallax']),
                ],
            ];

        // 04. Image Gallery
        case 'gallery':
            $images = [];
            if (!empty($attrs['images']) && is_array($attrs['images'])) {
                foreach ($attrs['images'] as $img) {
                    $images[] = [
                        'src'     => $img['src'] ?? '',
                        'alt'     => $img['alt'] ?? 'Gallery preview',
                        'caption' => $img['caption'] ?? '',
                    ];
                }
            }
            return [
                'type' => 'image_gallery',
                'data' => [
                    'eyebrow' => $attrs['eyebrow'] ?? '',
                    'heading' => $attrs['heading'] ?? '',
                    'layout'  => $attrs['layout'] ?? '2-column',
                    'caption' => $attrs['caption'] ?? '',
                    'images'  => $images,
                ],
            ];

        // 05. Video
        case 'video':
            return [
                'type' => 'video',
                'data' => [
                    'heading' => $attrs['heading'] ?? '',
                    'caption' => $attrs['caption'] ?? '',
                    'video'   => [
                        'src'         => $attrs['src'] ?? '',
                        'poster'      => $attrs['poster'] ?? '',
                        'alt'         => $attrs['alt'] ?? 'Case study demonstration video',
                        'controls'    => $attrs['controls'] ?? true,
                        'autoplay'    => !empty($attrs['autoplay']),
                        'muted'       => !empty($attrs['muted']),
                        'loop'        => !empty($attrs['loop']),
                        'aspectRatio' => $attrs['aspectRatio'] ?? '16/9',
                    ],
                ],
            ];

        // 06. Animation
        case 'animation':
            return [
                'type' => 'animation',
                'data' => [
                    'title'         => $attrs['title'] ?? '',
                    'description'   => $attrs['description'] ?? '',
                    'animationType' => $attrs['animationType'] ?? 'interactive',
                    'assetUrl'      => $attrs['assetUrl'] ?? '',
                ],
            ];

        // 07. Before & After
        case 'before-after':
            return [
                'type' => 'before_after',
                'data' => [
                    'eyebrow'     => $attrs['eyebrow'] ?? '',
                    'heading'     => $attrs['heading'] ?? '',
                    'description' => $attrs['description'] ?? '',
                    'beforeLabel' => $attrs['beforeLabel'] ?? 'Before',
                    'afterLabel'  => $attrs['afterLabel'] ?? 'After',
                    'caption'     => $attrs['caption'] ?? '',
                    'beforeImage' => [
                        'src' => $attrs['beforeSrc'] ?? '',
                        'alt' => $attrs['beforeAlt'] ?? 'Before redesign state',
                    ],
                    'afterImage'  => [
                        'src' => $attrs['afterSrc'] ?? '',
                        'alt' => $attrs['afterAlt'] ?? 'After redesign state',
                    ],
                ],
            ];

        // 08. Two-Column Content
        case 'two-column':
            $content_arr = !empty($attrs['content'])
                ? (is_array($attrs['content']) ? $attrs['content'] : explode("\n", $attrs['content']))
                : [];
            $bullets_arr = !empty($attrs['bullets'])
                ? (is_array($attrs['bullets']) ? $attrs['bullets'] : explode("\n", $attrs['bullets']))
                : [];
            return [
                'type' => 'two_column_content',
                'data' => [
                    'layout'  => $attrs['layout'] ?? 'text-left',
                    'eyebrow' => $attrs['eyebrow'] ?? '',
                    'heading' => $attrs['heading'] ?? '',
                    'content' => array_values(array_filter(array_map('trim', $content_arr))),
                    'bullets' => array_values(array_filter(array_map('trim', $bullets_arr))),
                    'caption' => $attrs['caption'] ?? '',
                    'media'   => [
                        'src' => $attrs['mediaSrc'] ?? '',
                        'alt' => $attrs['mediaAlt'] ?? 'Feature overview visual',
                    ],
                ],
            ];

        // 09. Statistics
        case 'statistics':
            $items = [];
            if (!empty($attrs['items']) && is_array($attrs['items'])) {
                foreach ($attrs['items'] as $item) {
                    $items[] = [
                        'value'       => $item['value'] ?? '',
                        'label'       => $item['label'] ?? '',
                        'description' => $item['description'] ?? '',
                    ];
                }
            }
            return [
                'type' => 'statistics',
                'data' => [
                    'eyebrow' => $attrs['eyebrow'] ?? '',
                    'heading' => $attrs['heading'] ?? '',
                    'items'   => $items,
                ],
            ];

        // 10. Quote
        case 'quote':
            return [
                'type' => 'quote',
                'data' => [
                    'quote'   => $attrs['quote'] ?? '',
                    'author'  => $attrs['author'] ?? '',
                    'role'    => $attrs['role'] ?? '',
                    'company' => $attrs['company'] ?? '',
                    'avatar'  => !empty($attrs['avatarSrc']) ? [
                        'src' => $attrs['avatarSrc'],
                        'alt' => $attrs['author'] ?? 'Quote author',
                    ] : null,
                ],
            ];

        // 11. Project Metadata
        case 'project-metadata':
            $services = !empty($attrs['services'])
                ? (is_array($attrs['services']) ? $attrs['services'] : explode(',', $attrs['services']))
                : [];
            $tools = !empty($attrs['tools'])
                ? (is_array($attrs['tools']) ? $attrs['tools'] : explode(',', $attrs['tools']))
                : [];
            return [
                'type' => 'project_metadata',
                'data' => [
                    'client'   => $attrs['client'] ?? '',
                    'industry' => $attrs['industry'] ?? '',
                    'year'     => $attrs['year'] ?? '',
                    'duration' => $attrs['duration'] ?? '',
                    'liveUrl'  => $attrs['liveUrl'] ?? '',
                    'services' => array_values(array_filter(array_map('trim', $services))),
                    'tools'    => array_values(array_filter(array_map('trim', $tools))),
                ],
            ];

        // 12. Spacer & Divider
        case 'spacer-divider':
            return [
                'type' => 'spacer_divider',
                'data' => [
                    'spacing'     => $attrs['spacing'] ?? 'medium',
                    'showDivider' => !empty($attrs['showDivider']),
                ],
            ];

        default:
            return null;
    }
}

// -----------------------------------------------------------------------------
// 6. REST API & GRAPHQL EXPOSURE
// -----------------------------------------------------------------------------
add_action('rest_api_init', function () {
    register_rest_field('projects', 'case_study_blocks', [
        'get_callback' => function ($post_arr) {
            return color_vision_format_case_study_blocks($post_arr['id']);
        },
        'schema' => null,
    ]);
});

add_action('graphql_register_types', function () {
    register_graphql_field('Project', 'caseStudyBlocksJson', [
        'type'        => 'String',
        'description' => 'Serialized JSON string of the 12 dynamic case study blocks for Next.js BlockRenderer',
        'resolve'     => function ($root) {
            $blocks = color_vision_format_case_study_blocks($root->ID);
            return wp_json_encode($blocks);
        },
    ]);
});
