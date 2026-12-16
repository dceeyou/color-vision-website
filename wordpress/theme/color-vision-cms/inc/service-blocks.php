<?php
/**
 * Gutenberg Service Pillar Blocks Architecture
 *
 * Registers native Gutenberg custom blocks for Color Vision Service Pillar pages:
 * 1. Pillar Capabilities List (Capabilities, descriptions, deliverables)
 * 2. Pillar Process & Methodology (5-Stage process details)
 * 3. Pillar Specialized FAQs (Question & Answer accordion items)
 *
 * Operates with $0 expenditure using native WordPress Block APIs.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER SERVICE PILLAR BLOCK CATEGORY
// -----------------------------------------------------------------------------
add_filter('block_categories_all', function ($categories) {
    return array_merge([
        [
            'slug'  => 'color-vision-service',
            'title' => 'Color Vision Service Pillar',
            'icon'  => 'admin-tools',
        ]
    ], $categories);
});

// -----------------------------------------------------------------------------
// 2. ENQUEUE SERVICE PILLAR BLOCK EDITOR SCRIPTS
// -----------------------------------------------------------------------------
add_action('enqueue_block_editor_assets', function () {
    $script_path = get_template_directory() . '/assets/service-blocks.js';
    $script_uri  = get_template_directory_uri() . '/assets/service-blocks.js';

    if (file_exists($script_path)) {
        wp_enqueue_script(
            'color-vision-service-blocks',
            $script_uri,
            ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n'],
            filemtime($script_path),
            true
        );
    }
});

// -----------------------------------------------------------------------------
// 3. REGISTER SERVICE PILLAR BLOCK TYPES IN PHP
// -----------------------------------------------------------------------------
add_action('init', function () {
    register_block_type('colorvision/pillar-capabilities', [
        'api_version'     => 2,
        'title'           => 'Pillar Capabilities Section',
        'category'        => 'color-vision-service',
        'icon'            => 'list-view',
        'description'     => 'Manage core capabilities and deliverable packages for this service pillar.',
        'attributes'      => [
            'heading'      => ['type' => 'string', 'default' => 'Core Capabilities'],
            'intro'        => ['type' => 'string', 'default' => ''],
            'capabilities' => ['type' => 'array', 'default' => []],
        ],
        'render_callback' => function ($attributes) {
            return '<div class="cv-pillar-capabilities-placeholder" style="padding:20px;background:#1A1D24;color:#F4F2ED;border-radius:8px;">'
                . '<strong>' . esc_html($attributes['heading'] ?? 'Core Capabilities') . '</strong>'
                . '<p style="color:#8E9098;font-size:13px;margin:4px 0 0;">Headless Next.js will render these capabilities with responsive grids and deliverable tags.</p>'
                . '</div>';
        },
    ]);

    register_block_type('colorvision/pillar-process', [
        'api_version'     => 2,
        'title'           => 'Pillar 5-Stage Process',
        'category'        => 'color-vision-service',
        'icon'            => 'randomize',
        'description'     => 'Manage the 5-stage methodology stages and client collaboration checkpoints.',
        'attributes'      => [
            'heading' => ['type' => 'string', 'default' => 'Our 5-Stage Methodology'],
            'intro'   => ['type' => 'string', 'default' => ''],
            'stages'  => ['type' => 'array', 'default' => []],
        ],
        'render_callback' => function ($attributes) {
            return '<div class="cv-pillar-process-placeholder" style="padding:20px;background:#1A1D24;color:#F4F2ED;border-radius:8px;">'
                . '<strong>' . esc_html($attributes['heading'] ?? 'Our 5-Stage Methodology') . '</strong>'
                . '<p style="color:#8E9098;font-size:13px;margin:4px 0 0;">Headless Next.js will render the 5-stage process steps.</p>'
                . '</div>';
        },
    ]);

    register_block_type('colorvision/pillar-faqs', [
        'api_version'     => 2,
        'title'           => 'Pillar Specialized FAQs',
        'category'        => 'color-vision-service',
        'icon'            => 'editor-help',
        'description'     => 'Manage specialized discipline questions and detailed answers.',
        'attributes'      => [
            'heading' => ['type' => 'string', 'default' => 'Frequently Asked Questions'],
            'faqs'    => ['type' => 'array', 'default' => []],
        ],
        'render_callback' => function ($attributes) {
            return '<div class="cv-pillar-faqs-placeholder" style="padding:20px;background:#1A1D24;color:#F4F2ED;border-radius:8px;">'
                . '<strong>' . esc_html($attributes['heading'] ?? 'Frequently Asked Questions') . '</strong>'
                . '<p style="color:#8E9098;font-size:13px;margin:4px 0 0;">Headless Next.js will render the accordion FAQs.</p>'
                . '</div>';
        },
    ]);
});
