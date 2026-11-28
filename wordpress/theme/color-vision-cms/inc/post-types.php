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
        'show_in_menu'        => 'edit.php?post_type=page',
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
        'show_in_menu'        => 'edit.php?post_type=page',
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'testimonial',
        'graphql_plural_name' => 'testimonials',
        'menu_icon'           => 'dashicons-testimonial',
        'supports'            => ['title', 'editor', 'thumbnail', 'page-attributes'],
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
        'show_in_menu'        => 'edit.php?post_type=page',
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'faq',
        'graphql_plural_name' => 'faqs',
        'menu_icon'           => 'dashicons-editor-help',
        'supports'            => ['title', 'editor', 'page-attributes'],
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
        'show_in_menu'        => 'edit.php?post_type=page',
        'show_in_rest'        => true,
        'show_in_graphql'     => true,
        'graphql_single_name' => 'processStep',
        'graphql_plural_name' => 'processSteps',
        'menu_icon'           => 'dashicons-randomize',
        'supports'            => ['title', 'editor', 'page-attributes'],
    ]);
});
