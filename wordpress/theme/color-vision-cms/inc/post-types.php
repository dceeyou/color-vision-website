<?php
/**
 * Custom Post Types & Taxonomies Registration
 *
 * Registers the 5 core content types for Color Vision with native WP REST API
 * and WPGraphQL exposure. Operates with zero third-party CPT plugins.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('init', function () {
    // -------------------------------------------------------------------------
    // 1. PORTFOLIO PROJECTS (`projects`)
    // -------------------------------------------------------------------------
    register_post_type('projects', [
        'labels' => [
            'name'               => 'Projects',
            'singular_name'      => 'Project',
            'add_new_item'       => 'Add New Project',
            'edit_item'          => 'Edit Project',
            'all_items'          => 'All Projects',
            'search_items'       => 'Search Projects',
        ],
        'public'              => true,
        'has_archive'         => true,
        'publicly_queryable'  => true,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'menu_position'       => 21,
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'project',
        'graphql_plural_name' => 'projects',
        'menu_icon'           => 'dashicons-portfolio',
        'supports'            => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields', 'revisions'],
        'template'            => [
            ['colorvision/rich-text', [
                'eyebrow'    => 'THE CHALLENGE',
                'heading'    => 'Project Overview',
                'subheading' => 'Context & Problem Statement',
                'content'    => 'Describe the client challenge, user pain points, and strategic objectives.',
                'alignment'  => 'left',
            ]],
            ['colorvision/project-metadata', [
                'client'    => '',
                'industry'  => '',
                'year'      => '',
                'duration'  => '',
                'services'  => '',
                'tools'     => '',
                'liveUrl'   => '',
            ]],
            ['colorvision/spacer-divider', [
                'spacing'     => 'medium',
                'showDivider' => true,
            ]],
            ['colorvision/two-column', [
                'layout'  => 'text-left',
                'eyebrow' => 'STRATEGIC DIRECTION',
                'heading' => 'Design & Architecture',
                'content' => [
                    'Describe research insights, wireframes, and design direction.',
                    'Describe the high-fidelity implementation, component systems, and design tokens.',
                ],
                'bullets' => [],
            ]],
            ['colorvision/statistics', [
                'eyebrow'  => 'MEASURABLE IMPACT',
                'heading'  => 'Key Metrics & Outcomes',
                'rawItems' => '',
                'items'    => [],
            ]],
            ['colorvision/quote', [
                'quote'   => '',
                'author'  => '',
                'role'    => '',
                'company' => '',
            ]],
            ['colorvision/spacer-divider', [
                'spacing'     => 'large',
                'showDivider' => false,
            ]],
        ],
        'template_lock'       => false,
        'rewrite'             => ['slug' => 'work'],
    ]);

    // Project Category Taxonomy
    register_taxonomy('project_category', ['projects'], [
        'labels' => [
            'name'          => 'Project Categories',
            'singular_name' => 'Project Category',
        ],
        'public'            => true,
        'hierarchical'      => true,
        'show_in_rest'      => true,
        'show_in_graphql'   => true,
        'graphql_single_name' => 'projectCategory',
        'graphql_plural_name' => 'projectCategories',
        'rewrite'           => ['slug' => 'project-category'],
    ]);

    // -------------------------------------------------------------------------
    // 2. SERVICES (`services`)
    // -------------------------------------------------------------------------
    register_post_type('services', [
        'labels' => [
            'name'          => 'Services',
            'singular_name' => 'Service',
            'add_new_item'  => 'Add New Service',
            'edit_item'     => 'Edit Service',
        ],
        'public'              => true,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'menu_position'       => 22,
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'service',
        'graphql_plural_name' => 'services',
        'menu_icon'           => 'dashicons-admin-tools',
        'supports'            => ['title', 'editor', 'page-attributes'],
    ]);

    // -------------------------------------------------------------------------
    // 3. TESTIMONIALS (`testimonials`)
    // -------------------------------------------------------------------------
    register_post_type('testimonials', [
        'labels' => [
            'name'          => 'Testimonials',
            'singular_name' => 'Testimonial',
            'add_new_item'  => 'Add New Testimonial',
            'edit_item'     => 'Edit Testimonial',
        ],
        'public'              => true,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'menu_position'       => 23,
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'testimonial',
        'graphql_plural_name' => 'testimonials',
        'menu_icon'           => 'dashicons-testimonial',
        'supports'            => ['title', 'thumbnail', 'page-attributes'],
    ]);

    // -------------------------------------------------------------------------
    // 4. FAQS (`faqs`)
    // -------------------------------------------------------------------------
    register_post_type('faqs', [
        'labels' => [
            'name'          => 'FAQs',
            'singular_name' => 'FAQ',
            'add_new_item'  => 'Add New FAQ Question',
            'edit_item'     => 'Edit FAQ Question',
        ],
        'public'              => true,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'menu_position'       => 25,
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'faq',
        'graphql_plural_name' => 'faqs',
        'menu_icon'           => 'dashicons-editor-help',
        'supports'            => ['title', 'page-attributes'],
    ]);

    // -------------------------------------------------------------------------
    // 5. PROCESS STEPS (`process_steps`)
    // -------------------------------------------------------------------------
    register_post_type('process_steps', [
        'labels' => [
            'name'          => 'Process Steps',
            'singular_name' => 'Process Step',
            'add_new_item'  => 'Add New Step',
            'edit_item'     => 'Edit Step',
        ],
        'public'              => true,
        'show_ui'             => true,
        'show_in_menu'        => true,
        'menu_position'       => 24,
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'processStep',
        'graphql_plural_name' => 'processSteps',
        'menu_icon'           => 'dashicons-randomize',
        'supports'            => ['title', 'page-attributes'],
    ]);
});

// Sync any legacy post_content into structured ACF fields if blank (preserves admin edits when editor pane is hidden)
add_action('admin_init', function () {
    if (get_option('cv_sync_post_content_to_acf_v1')) {
        return;
    }

    $faqs = get_posts(['post_type' => 'faqs', 'post_status' => 'any', 'posts_per_page' => -1]);
    foreach ($faqs as $faq_post) {
        $ans = get_post_meta($faq_post->ID, 'answer', true);
        if (empty($ans) && !empty(trim((string) $faq_post->post_content))) {
            update_post_meta($faq_post->ID, 'answer', wp_strip_all_tags($faq_post->post_content));
        }
        if (empty(get_post_meta($faq_post->ID, 'question', true))) {
            update_post_meta($faq_post->ID, 'question', $faq_post->post_title);
        }
    }

    $testimonials = get_posts(['post_type' => 'testimonials', 'post_status' => 'any', 'posts_per_page' => -1]);
    foreach ($testimonials as $t_post) {
        $q = get_post_meta($t_post->ID, 'quote', true);
        if (empty($q) && !empty(trim((string) $t_post->post_content))) {
            update_post_meta($t_post->ID, 'quote', wp_strip_all_tags($t_post->post_content));
        }
    }

    update_option('cv_sync_post_content_to_acf_v1', 1);
});

// -----------------------------------------------------------------------------
// 6. AUTO-SEED CORE AI BRAND POSITIONING FAQS
// -----------------------------------------------------------------------------
add_action('init', function () {
    if (get_option('cv_ai_faqs_seeded_v2')) {
        return;
    }

    $ai_faqs = [
        [
            'title' => 'How does Color Vision use AI in its design process?',
            'answer' => 'We use AI-powered tools and intelligent workflows to support research, creative exploration, content development and production. This helps us reduce repetitive work, accelerate project delivery and make better use of our clients\' time. Every important creative and design decision remains guided by human expertise, strategic thinking and quality standards.',
            'order' => 2,
        ],
        [
            'title' => 'Does using AI mean Color Vision replaces human designers?',
            'answer' => 'Not at all. AI is part of our toolkit, not a replacement for creative expertise. Our designers lead the strategy, creative direction, problem-solving and quality assurance. We use intelligent tools to make the process more efficient while keeping human creativity at the centre of every project.',
            'order' => 3,
        ],
    ];

    foreach ($ai_faqs as $faq) {
        $existing_query = new WP_Query([
            'post_type'      => 'faqs',
            'title'          => $faq['title'],
            'post_status'    => 'any',
            'posts_per_page' => 1,
            'fields'         => 'ids',
        ]);
        if (!$existing_query->have_posts()) {
            $post_id = wp_insert_post([
                'post_title'   => $faq['title'],
                'post_content' => $faq['answer'],
                'post_status'  => 'publish',
                'post_type'    => 'faqs',
                'menu_order'   => $faq['order'],
            ]);
            if ($post_id && !is_wp_error($post_id)) {
                update_post_meta($post_id, 'question', $faq['title']);
                update_post_meta($post_id, 'answer', $faq['answer']);
                update_post_meta($post_id, 'display_order', $faq['order']);
            }
        }
    }

    update_option('cv_ai_faqs_seeded_v2', 1);
}, 20);
