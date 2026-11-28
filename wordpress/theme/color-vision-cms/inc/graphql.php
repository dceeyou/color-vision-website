<?php
/**
 * WPGraphQL Custom Schema Extensions
 *
 * Exposes native WordPress site settings and custom Gutenberg block data
 * to the GraphQL schema without requiring ACF Pro.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('graphql_register_types', function () {
    // -------------------------------------------------------------------------
    // 1. REGISTER SiteSettings GRAPHQL TYPE
    // -------------------------------------------------------------------------
    register_graphql_object_type('SiteSettingsData', [
        'description' => 'Global site settings and studio branding',
        'fields'      => [
            'brandName'         => ['type' => 'String'],
            'tagline'           => ['type' => 'String'],
            'email'             => ['type' => 'String'],
            'phone'             => ['type' => 'String'],
            'location'          => ['type' => 'String'],
            'footerDescription' => ['type' => 'String'],
            'footerStatement'   => ['type' => 'String'],
            'copyrightText'     => ['type' => 'String'],
            'instagram'         => ['type' => 'String'],
            'linkedin'          => ['type' => 'String'],
            'behance'           => ['type' => 'String'],
            'dribbble'          => ['type' => 'String'],
        ],
    ]);

    // Register top-level field `siteSettings`
    register_graphql_field('RootQuery', 'siteSettings', [
        'type'        => 'SiteSettingsData',
        'description' => 'Retrieves global site settings for Color Vision',
        'resolve'     => function () {
            return [
                'brandName'         => get_option('cv_brand_name', 'Color Vision'),
                'tagline'           => get_option('cv_tagline', 'Design That Matters.'),
                'email'             => get_option('cv_email', 'info@colorvision.lk'),
                'phone'             => get_option('cv_phone', '+94 76 142 8445'),
                'location'          => get_option('cv_location', 'Colombo, Sri Lanka'),
                'footerDescription' => get_option('cv_footer_description', 'Independent design studio based in Sri Lanka...'),
                'footerStatement'   => get_option('cv_footer_statement', 'Ideas, made clear.'),
                'copyrightText'     => get_option('cv_copyright_text', '© Color Vision. All rights reserved.'),
                'instagram'         => get_option('cv_social_instagram', 'https://instagram.com/colorvision'),
                'linkedin'          => get_option('cv_social_linkedin', 'https://linkedin.com/company/colorvision'),
                'behance'           => get_option('cv_social_behance', 'https://behance.net/colorvision'),
                'dribbble'          => get_option('cv_social_dribbble', 'https://dribbble.com/colorvision'),
            ];
        },
    ]);
});
