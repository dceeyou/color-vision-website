<?php
/**
 * WPGraphQL Custom Schema Extensions
 *
 * Exposes native WordPress site settings, custom Gutenberg block data,
 * and page-specific postmeta fields to the GraphQL schema without requiring ACF Pro.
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
            'logoUrl'           => ['type' => 'String'],
            'email'             => ['type' => 'String'],
            'phone'             => ['type' => 'String'],
            'whatsappUrl'       => ['type' => 'String'],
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
                'logoUrl'           => get_option('cv_logo_url', '/logo.png'),
                'email'             => get_option('cv_email', 'info@colorvision.lk'),
                'phone'             => get_option('cv_phone', '+94 76 142 8445'),
                'whatsappUrl'       => get_option('cv_whatsapp_url', 'https://wa.me/94761428445'),
                'location'          => get_option('cv_location', 'Colombo, Sri Lanka'),
                'footerDescription' => get_option('cv_footer_description', 'Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.'),
                'footerStatement'   => get_option('cv_footer_statement', 'Ideas, made clear.'),
                'copyrightText'     => get_option('cv_copyright_text', '© Color Vision. All rights reserved.'),
                'instagram'         => get_option('cv_social_instagram', 'https://instagram.com/colorvision'),
                'linkedin'          => get_option('cv_social_linkedin', 'https://linkedin.com/company/colorvision'),
                'behance'           => get_option('cv_social_behance', 'https://behance.net/colorvision'),
                'dribbble'          => get_option('cv_social_dribbble', 'https://dribbble.com/colorvision'),
            ];
        },
    ]);

    // -------------------------------------------------------------------------
    // 2. REGISTER About Us Postmeta GraphQL Types
    // -------------------------------------------------------------------------
    register_graphql_object_type('AboutPortraitData', [
        'description' => 'Portrait media for founder',
        'fields'      => [
            'sourceUrl' => ['type' => 'String'],
            'altText'   => ['type' => 'String'],
        ],
    ]);

    register_graphql_object_type('AboutFieldsData', [
        'description' => 'About Us page ACF/postmeta fields',
        'fields'      => [
            'heroEyebrow'             => ['type' => 'String'],
            'heroHeading1'            => ['type' => 'String'],
            'heroHeading2'            => ['type' => 'String'],
            'heroDescription'         => ['type' => 'String'],
            'storyHeading'            => ['type' => 'String'],
            'storyHighlight'          => ['type' => 'String'],
            'storyParagraphs'         => ['type' => 'String'],
            'founderName'             => ['type' => 'String'],
            'founderRole'             => ['type' => 'String'],
            'founderLocation'         => ['type' => 'String'],
            'founderBio'              => ['type' => 'String'],
            'founderPortrait'         => ['type' => 'AboutPortraitData'],
            'founderLinkedin'         => ['type' => 'String'],
            'founderBehance'          => ['type' => 'String'],
            'founderWhatsapp'         => ['type' => 'String'],
            'founderFacebook'         => ['type' => 'String'],
            'founderInstagram'        => ['type' => 'String'],
            'founderDribbble'         => ['type' => 'String'],
            'founderWebsite'          => ['type' => 'String'],
            'founderQuoteLine1'       => ['type' => 'String'],
            'founderQuoteHighlight'   => ['type' => 'String'],
            'founderQuoteLine2'       => ['type' => 'String'],
            'founderQuoteSupporting'  => ['type' => 'String'],
        ],
    ]);

    register_graphql_field('Page', 'aboutFields', [
        'type'        => 'AboutFieldsData',
        'description' => 'ACF postmeta fields for About Us page',
        'resolve'     => function ($root) {
            $post_id = $root->ID;
            $portrait_url = get_post_meta($post_id, 'founder_portrait_url', true);
            if (!$portrait_url) {
                $portrait_url = '/founder/dilshan-udawatta.webp';
            }
            return [
                'heroEyebrow'            => get_post_meta($post_id, 'hero_eyebrow', true) ?: 'ABOUT COLOR VISION',
                'heroHeading1'           => get_post_meta($post_id, 'hero_heading1', true) ?: 'Design with purpose.',
                'heroHeading2'           => get_post_meta($post_id, 'hero_heading2', true) ?: 'Create with intention.',
                'heroDescription'        => get_post_meta($post_id, 'hero_description', true) ?: '',
                'storyHeading'           => get_post_meta($post_id, 'story_heading', true) ?: 'How We Started — And Why',
                'storyHighlight'         => get_post_meta($post_id, 'story_highlight', true) ?: '',
                'storyParagraphs'        => get_post_meta($post_id, 'story_paragraphs', true) ?: '',
                'founderName'            => get_post_meta($post_id, 'founder_name', true) ?: 'Dilshan Udawatta',
                'founderRole'            => get_post_meta($post_id, 'founder_role', true) ?: 'Founder & Creative Director',
                'founderLocation'        => get_post_meta($post_id, 'founder_location', true) ?: 'Colombo, Sri Lanka',
                'founderBio'             => get_post_meta($post_id, 'founder_bio', true) ?: '',
                'founderPortrait'        => [
                    'sourceUrl' => $portrait_url,
                    'altText'   => 'Dilshan Udawatta — Founder and Creative Director of Color Vision',
                ],
                'founderLinkedin'        => get_post_meta($post_id, 'founder_linkedin', true) ?: '',
                'founderBehance'         => get_post_meta($post_id, 'founder_behance', true) ?: '',
                'founderWhatsapp'        => get_post_meta($post_id, 'founder_whatsapp', true) ?: '',
                'founderFacebook'        => get_post_meta($post_id, 'founder_facebook', true) ?: '',
                'founderInstagram'       => get_post_meta($post_id, 'founder_instagram', true) ?: '',
                'founderDribbble'        => get_post_meta($post_id, 'founder_dribbble', true) ?: '',
                'founderWebsite'         => get_post_meta($post_id, 'founder_website', true) ?: '',
                'founderQuoteLine1'      => get_post_meta($post_id, 'founder_quote_line1', true) ?: '',
                'founderQuoteHighlight'  => get_post_meta($post_id, 'founder_quote_highlight', true) ?: '',
                'founderQuoteLine2'      => get_post_meta($post_id, 'founder_quote_line2', true) ?: '',
                'founderQuoteSupporting' => get_post_meta($post_id, 'founder_quote_supporting', true) ?: '',
            ];
        },
    ]);

    // -------------------------------------------------------------------------
    // 3. REGISTER Contact Us Postmeta GraphQL Types
    // -------------------------------------------------------------------------
    register_graphql_object_type('ContactFieldsData', [
        'description' => 'Contact page ACF/postmeta fields',
        'fields'      => [
            'heroEyebrow'          => ['type' => 'String'],
            'heroHeading1'         => ['type' => 'String'],
            'heroHeading2'         => ['type' => 'String'],
            'heroDescription'      => ['type' => 'String'],
            'email'                => ['type' => 'String'],
            'secondaryEmail'       => ['type' => 'String'],
            'phone'                => ['type' => 'String'],
            'whatsappNumber'       => ['type' => 'String'],
            'whatsappUrl'          => ['type' => 'String'],
            'location'             => ['type' => 'String'],
            'businessHours'        => ['type' => 'String'],
            'linkedinUrl'          => ['type' => 'String'],
            'behanceUrl'           => ['type' => 'String'],
            'facebookUrl'          => ['type' => 'String'],
            'instagramUrl'         => ['type' => 'String'],
            'dribbbleUrl'          => ['type' => 'String'],
            'websiteUrl'           => ['type' => 'String'],
            'formHeading'          => ['type' => 'String'],
            'formDescription'      => ['type' => 'String'],
            'formSubmitLabel'      => ['type' => 'String'],
            'formSuccessMessage'   => ['type' => 'String'],
            'formErrorMessage'     => ['type' => 'String'],
            'formRecipientEmail'   => ['type' => 'String'],
            'workflowHeading'      => ['type' => 'String'],
            'workflowResponseTime' => ['type' => 'String'],
            'seoTitle'             => ['type' => 'String'],
            'metaDescription'      => ['type' => 'String'],
        ],
    ]);

    register_graphql_field('Page', 'contactFields', [
        'type'        => 'ContactFieldsData',
        'description' => 'ACF postmeta fields for Contact page',
        'resolve'     => function ($root) {
            $post_id = $root->ID;
            return [
                'heroEyebrow'          => get_post_meta($post_id, 'hero_eyebrow', true) ?: "LET'S CREATE TOGETHER",
                'heroHeading1'         => get_post_meta($post_id, 'hero_heading1', true) ?: 'Have an idea?',
                'heroHeading2'         => get_post_meta($post_id, 'hero_heading2', true) ?: "Let's make it matter.",
                'heroDescription'      => get_post_meta($post_id, 'hero_description', true) ?: '',
                'email'                => get_post_meta($post_id, 'email', true) ?: 'info@colorvision.lk',
                'secondaryEmail'       => get_post_meta($post_id, 'secondary_email', true) ?: '',
                'phone'                => get_post_meta($post_id, 'phone', true) ?: '+94 76 142 8445',
                'whatsappNumber'       => get_post_meta($post_id, 'whatsapp_number', true) ?: '+94 76 142 8445',
                'whatsappUrl'          => get_post_meta($post_id, 'whatsapp_url', true) ?: 'https://wa.me/94761428445',
                'location'             => get_post_meta($post_id, 'location', true) ?: 'Colombo, Sri Lanka',
                'businessHours'        => get_post_meta($post_id, 'business_hours', true) ?: 'Mon – Fri: 9:00 AM – 6:00 PM (GMT+5:30)',
                'linkedinUrl'          => get_post_meta($post_id, 'linkedin_url', true) ?: '',
                'behanceUrl'           => get_post_meta($post_id, 'behance_url', true) ?: '',
                'facebookUrl'          => get_post_meta($post_id, 'facebook_url', true) ?: '',
                'instagramUrl'         => get_post_meta($post_id, 'instagram_url', true) ?: '',
                'dribbbleUrl'          => get_post_meta($post_id, 'dribbble_url', true) ?: '',
                'websiteUrl'           => get_post_meta($post_id, 'website_url', true) ?: '',
                'formHeading'          => get_post_meta($post_id, 'form_heading', true) ?: 'Project Inquiry',
                'formDescription'      => get_post_meta($post_id, 'form_description', true) ?: '',
                'formSubmitLabel'      => get_post_meta($post_id, 'form_submit_label', true) ?: 'Send Project Inquiry',
                'formSuccessMessage'   => get_post_meta($post_id, 'form_success_message', true) ?: 'Thank you. Your inquiry has been received.',
                'formErrorMessage'     => get_post_meta($post_id, 'form_error_message', true) ?: 'Something went wrong sending your inquiry.',
                'formRecipientEmail'   => get_post_meta($post_id, 'form_recipient_email', true) ?: '',
                'workflowHeading'      => get_post_meta($post_id, 'workflow_heading', true) ?: 'What happens next?',
                'workflowResponseTime' => get_post_meta($post_id, 'workflow_response_time', true) ?: 'Within 24–48 business hours',
                'seoTitle'             => get_post_meta($post_id, 'seo_title', true) ?: 'Contact Color Vision | Start a Project',
                'metaDescription'      => get_post_meta($post_id, 'meta_description', true) ?: '',
            ];
        },
    ]);

    // -------------------------------------------------------------------------
    // 4. REGISTER Service Pillar Postmeta GraphQL Types
    // -------------------------------------------------------------------------
    register_graphql_object_type('ServicePillarFieldsData', [
        'description' => 'Service pillar ACF/postmeta fields and SEO metadata',
        'fields'      => [
            'badge'                  => ['type' => 'String'],
            'h1'                     => ['type' => 'String'],
            'h1Highlight'            => ['type' => 'String'],
            'h1highlight'            => ['type' => 'String'],
            'h1Sub'                  => ['type' => 'String'],
            'h1sub'                  => ['type' => 'String'],
            'metaTitle'              => ['type' => 'String'],
            'metatitle'              => ['type' => 'String'],
            'metaDescription'        => ['type' => 'String'],
            'metadescription'        => ['type' => 'String'],
            'introParagraph'         => ['type' => 'String'],
            'introparagraph'         => ['type' => 'String'],
            'supportingParagraph'    => ['type' => 'String'],
            'supportingparagraph'    => ['type' => 'String'],
            'differentiationHeading' => ['type' => 'String'],
            'differentiationheading' => ['type' => 'String'],
            'differentiationBody'    => ['type' => 'String'],
            'differentiationbody'    => ['type' => 'String'],
        ],
    ]);

    register_graphql_field('Service', 'servicePillarFields', [
        'type'        => 'ServicePillarFieldsData',
        'description' => 'ACF postmeta fields for Service Pillar',
        'resolve'     => function ($root) {
            $post_id = $root->ID;
            $h1Highlight = get_post_meta($post_id, 'h1Highlight', true) ?: '';
            $h1Sub = get_post_meta($post_id, 'h1Sub', true) ?: '';
            $metaTitle = get_post_meta($post_id, 'metaTitle', true) ?: '';
            $metaDescription = get_post_meta($post_id, 'metaDescription', true) ?: '';
            $introParagraph = get_post_meta($post_id, 'introParagraph', true) ?: '';
            $supportingParagraph = get_post_meta($post_id, 'supportingParagraph', true) ?: '';
            $diffHeading = get_post_meta($post_id, 'differentiationHeading', true) ?: '';
            $diffBody = get_post_meta($post_id, 'differentiationBody', true) ?: '';

            return [
                'badge'                  => get_post_meta($post_id, 'badge', true) ?: '',
                'h1'                     => get_post_meta($post_id, 'h1', true) ?: '',
                'h1Highlight'            => $h1Highlight,
                'h1highlight'            => $h1Highlight,
                'h1Sub'                  => $h1Sub,
                'h1sub'                  => $h1Sub,
                'metaTitle'              => $metaTitle,
                'metatitle'              => $metaTitle,
                'metaDescription'        => $metaDescription,
                'metadescription'        => $metaDescription,
                'introParagraph'         => $introParagraph,
                'introparagraph'         => $introParagraph,
                'supportingParagraph'    => $supportingParagraph,
                'supportingparagraph'    => $supportingParagraph,
                'differentiationHeading' => $diffHeading,
                'differentiationheading' => $diffHeading,
                'differentiationBody'    => $diffBody,
                'differentiationbody'    => $diffBody,
            ];
        },
    ]);

    register_graphql_field('Service', 'serviceSectionsJson', [
        'type'        => 'String',
        'description' => 'Parsed JSON of Gutenberg blocks for the service pillar',
        'resolve'     => function ($root) {
            $post = get_post($root->ID);
            if (!$post || empty($post->post_content)) {
                return null;
            }
            if (function_exists('parse_blocks')) {
                $blocks = parse_blocks($post->post_content);
                $sections = [];
                foreach ($blocks as $b) {
                    if (!empty($b['blockName']) && strpos($b['blockName'], 'colorvision/pillar-') === 0) {
                        $slug = str_replace('colorvision/pillar-', '', $b['blockName']);
                        $sections[] = [
                            'slug'  => $slug,
                            'attrs' => $b['attrs'] ?? [],
                        ];
                    }
                }
                return !empty($sections) ? wp_json_encode($sections) : null;
            }
            return null;
        },
    ]);

    // -------------------------------------------------------------------------
    // 5. REGISTER Services Hub Page Postmeta GraphQL Types
    // -------------------------------------------------------------------------
    register_graphql_object_type('ServicesHubFieldsData', [
        'description' => 'Services Hub overview page ACF/postmeta fields',
        'fields'      => [
            'badge'           => ['type' => 'String'],
            'h1'              => ['type' => 'String'],
            'h1Highlight'     => ['type' => 'String'],
            'intro'           => ['type' => 'String'],
            'supporting'      => ['type' => 'String'],
            'metaTitle'       => ['type' => 'String'],
            'metaDescription' => ['type' => 'String'],
        ],
    ]);

    register_graphql_field('Page', 'servicesHubFields', [
        'type'        => 'ServicesHubFieldsData',
        'description' => 'ACF postmeta fields for Services Hub overview page',
        'resolve'     => function ($root) {
            $post_id = $root->ID;
            return [
                'badge'           => get_post_meta($post_id, 'hub_badge', true) ?: '',
                'h1'              => get_post_meta($post_id, 'hub_h1', true) ?: '',
                'h1Highlight'     => get_post_meta($post_id, 'hub_h1_highlight', true) ?: '',
                'intro'           => get_post_meta($post_id, 'hub_intro', true) ?: '',
                'supporting'      => get_post_meta($post_id, 'hub_supporting', true) ?: '',
                'metaTitle'       => get_post_meta($post_id, 'seo_title', true) ?: '',
                'metaDescription' => get_post_meta($post_id, 'meta_description', true) ?: '',
            ];
        },
    ]);

    // -------------------------------------------------------------------------
    // 6. REGISTER TESTIMONIAL RELATIONSHIP RESOLVERS (SERVICE & PROJECT)
    // -------------------------------------------------------------------------
    register_graphql_object_type('TestimonialRelatedEntity', [
        'description' => 'Resolved WordPress Service or Project linked to a testimonial',
        'fields'      => [
            'databaseId' => ['type' => 'Int'],
            'title'      => ['type' => 'String'],
            'slug'       => ['type' => 'String'],
        ],
    ]);

    register_graphql_field('Testimonial', 'resolvedService', [
        'type'        => 'TestimonialRelatedEntity',
        'description' => 'Published Service linked via related_service relationship field',
        'resolve'     => function ($root) {
            return color_vision_resolve_testimonial_entity($root->ID, 'related_service', 'services');
        },
    ]);

    register_graphql_field('Testimonial', 'resolvedProject', [
        'type'        => 'TestimonialRelatedEntity',
        'description' => 'Published non-Coming-Soon Project linked via related_project relationship field',
        'resolve'     => function ($root) {
            return color_vision_resolve_testimonial_entity($root->ID, 'related_project', 'projects', true);
        },
    ]);

    register_graphql_field('Testimonial', 'legacyServiceCategory', [
        'type'        => 'String',
        'description' => 'Preserved legacy manual service category text prior to relationship migration',
        'resolve'     => function ($root) {
            $val = get_post_meta($root->ID, 'service_category', true);
            return is_string($val) && trim($val) !== '' ? trim($val) : null;
        },
    ]);

    register_graphql_field('Testimonial', 'legacyProjectReference', [
        'type'        => 'String',
        'description' => 'Preserved legacy manual project reference text prior to relationship migration',
        'resolve'     => function ($root) {
            $val = get_post_meta($root->ID, 'project_reference', true);
            return is_string($val) && trim($val) !== '' ? trim($val) : null;
        },
    ]);
});

/**
 * Resolve a testimonial relationship meta key safely to a published CPT entity.
 */
function color_vision_resolve_testimonial_entity($testimonial_id, $meta_key, $expected_post_type, $exclude_coming_soon = false) {
    $raw_id = get_post_meta($testimonial_id, $meta_key, true);
    if (is_array($raw_id)) {
        $raw_id = reset($raw_id);
    }
    $target_id = intval($raw_id);
    if ($target_id <= 0) {
        return null;
    }

    $target = get_post($target_id);
    if (!$target || $target->post_type !== $expected_post_type || $target->post_status !== 'publish') {
        return null;
    }

    if ($exclude_coming_soon) {
        $status = function_exists('get_field')
            ? get_field('project_status', $target_id)
            : get_post_meta($target_id, 'project_status', true);
        if (is_array($status)) {
            $status = reset($status);
        }
        if ($status === 'COMING_SOON') {
            return null;
        }
    }

    return [
        'databaseId' => intval($target->ID),
        'title'      => get_the_title($target->ID),
        'slug'       => $target->post_name,
    ];
}

// Also expose resolved relationships on the WP REST API for testimonials
add_action('rest_api_init', function () {
    register_rest_field('testimonials', 'resolved_service', [
        'get_callback' => function ($post_arr) {
            return color_vision_resolve_testimonial_entity($post_arr['id'], 'related_service', 'services');
        },
        'schema' => null,
    ]);
    register_rest_field('testimonials', 'resolved_project', [
        'get_callback' => function ($post_arr) {
            return color_vision_resolve_testimonial_entity($post_arr['id'], 'related_project', 'projects', true);
        },
        'schema' => null,
    ]);
});
