<?php
/**
 * Gutenberg Contact Us Section Blocks Architecture
 *
 * Registers 4 native Gutenberg custom blocks for Color Vision Contact page:
 * 1. Contact Hero (with Highlighted Heading & Eyebrow)
 * 2. Contact Channels & Direct Access (Email, Phone, WhatsApp, Location, Business Hours, Social Links)
 * 3. Inquiry Form Settings (Labels, Service/Budget Options, Messages, Recipient Email)
 * 4. What Happens Next / Engagement Workflow (Steps, Expected Response Time)
 *
 * Features bidirectional synchronization between Gutenberg blocks and ACF postmeta.
 * Operates with $0 expenditure using native WordPress Block APIs.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER CONTACT PAGE BLOCK CATEGORY
// -----------------------------------------------------------------------------
add_filter('block_categories_all', function ($categories) {
    return array_merge([
        [
            'slug'  => 'color-vision-contact',
            'title' => 'Color Vision Contact Page',
            'icon'  => 'email-alt',
        ]
    ], $categories);
});

// -----------------------------------------------------------------------------
// 2. ENQUEUE CONTACT PAGE BLOCK EDITOR SCRIPTS
// -----------------------------------------------------------------------------
add_action('enqueue_block_editor_assets', function () {
    $script_path = get_template_directory() . '/assets/contact-blocks.js';
    $script_uri  = get_template_directory_uri() . '/assets/contact-blocks.js';

    if (file_exists($script_path)) {
        wp_enqueue_script(
            'color-vision-contact-blocks',
            $script_uri,
            ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-i18n'],
            filemtime($script_path),
            true
        );
    }
});

// -----------------------------------------------------------------------------
// 3. REGISTER CONTACT US BLOCK TYPES IN PHP
// -----------------------------------------------------------------------------
function color_vision_get_contact_block_definitions() {
    return [
        'contact-hero' => [
            'label' => 'Contact Intro & Hero',
            'attributes' => [
                'isEnabled'         => ['type' => 'boolean', 'default' => true],
                'id'                => ['type' => 'string', 'default' => 'contact-sec-hero'],
                'eyebrow'           => ['type' => 'string', 'default' => 'START A CONVERSATION / CONTACT'],
                'headingLine1'      => ['type' => 'string', 'default' => 'Have an idea?'],
                'headingLine2'      => ['type' => 'string', 'default' => "Let's make it matter."],
                'description'       => ['type' => 'string', 'default' => "Tell us about your project, the challenge you're facing or the experience you want to create. Let's start with a conversation and explore what's possible."],
                'headingTextBefore' => ['type' => 'string', 'default' => 'Have an idea?'],
                'highlightedText'   => ['type' => 'string', 'default' => "Let's make it matter."],
                'headingTextAfter'  => ['type' => 'string', 'default' => ''],
                'highlightStyle'    => ['type' => 'string', 'default' => 'text-color-underline'],
                'highlightColor'    => ['type' => 'string', 'default' => '#FF5108'],
                'enableUnderline'   => ['type' => 'boolean', 'default' => true],
                'underlineColor'    => ['type' => 'string', 'default' => '#FF5108'],
            ],
        ],
        'contact-channels' => [
            'label' => 'Direct Contact Channels & Socials',
            'attributes' => [
                'isEnabled'       => ['type' => 'boolean', 'default' => true],
                'id'              => ['type' => 'string', 'default' => 'contact-sec-channels'],
                'heading'         => ['type' => 'string', 'default' => 'Prefer a direct conversation?'],
                'primaryEmail'    => ['type' => 'string', 'default' => 'info@colorvision.lk'],
                'secondaryEmail'  => ['type' => 'string', 'default' => ''],
                'phone'           => ['type' => 'string', 'default' => '+94 76 142 8445'],
                'whatsappNumber'  => ['type' => 'string', 'default' => '+94 76 142 8445'],
                'whatsappUrl'     => ['type' => 'string', 'default' => 'https://wa.me/94761428445'],
                'location'        => ['type' => 'string', 'default' => 'Colombo, Sri Lanka'],
                'businessHours'   => ['type' => 'string', 'default' => 'Mon – Fri: 9:00 AM – 6:00 PM (GMT+5:30)'],
                'linkedinUrl'     => ['type' => 'string', 'default' => 'https://linkedin.com/company/colorvision'],
                'behanceUrl'      => ['type' => 'string', 'default' => 'https://behance.net/colorvision'],
                'facebookUrl'     => ['type' => 'string', 'default' => ''],
                'instagramUrl'    => ['type' => 'string', 'default' => 'https://instagram.com/colorvision'],
                'dribbbleUrl'     => ['type' => 'string', 'default' => 'https://dribbble.com/colorvision'],
                'websiteUrl'      => ['type' => 'string', 'default' => ''],
            ],
        ],
        'contact-form' => [
            'label' => 'Project Inquiry Form Settings',
            'attributes' => [
                'isEnabled'         => ['type' => 'boolean', 'default' => true],
                'id'                => ['type' => 'string', 'default' => 'contact-sec-form'],
                'heading'           => ['type' => 'string', 'default' => 'Tell us about your project.'],
                'description'       => ['type' => 'string', 'default' => "Share a few details about what you're working on. The more we understand your goals, the better we can understand how to help."],
                'nameLabel'         => ['type' => 'string', 'default' => 'Your Full Name'],
                'emailLabel'        => ['type' => 'string', 'default' => 'Email Address'],
                'companyLabel'      => ['type' => 'string', 'default' => 'Company / Brand Name (Optional)'],
                'serviceLabel'      => ['type' => 'string', 'default' => 'What services do you need?'],
                'serviceOptions'    => ['type' => 'string', 'default' => "Brand Identity Design\nUI/UX Design\nDigital Product Design\nWeb Design\nDesign Systems\nVisual Communication\nSomething Else"],
                'budgetLabel'       => ['type' => 'string', 'default' => 'Project Budget Range'],
                'budgetOptions'     => ['type' => 'string', 'default' => "< $5,000\n$5,000 – $10,000\n$10,000 – $25,000\n$25,000+\nFlexible / Undisclosed"],
                'detailsLabel'      => ['type' => 'string', 'default' => 'Tell us about your project'],
                'submitButtonLabel' => ['type' => 'string', 'default' => 'Send Project Inquiry'],
                'successMessage'    => ['type' => 'string', 'default' => 'Thank you. Your inquiry has been received. We will review your project and get back to you soon.'],
                'errorMessage'      => ['type' => 'string', 'default' => 'Something went wrong sending your inquiry. Please reach out to us directly via email or WhatsApp.'],
                'recipientEmail'    => ['type' => 'string', 'default' => ''],
            ],
        ],
        'contact-workflow' => [
            'label' => 'Workflow & What Happens Next',
            'attributes' => [
                'isEnabled'            => ['type' => 'boolean', 'default' => true],
                'id'                   => ['type' => 'string', 'default' => 'contact-sec-workflow'],
                'heading'              => ['type' => 'string', 'default' => 'What happens next?'],
                'expectedResponseTime' => ['type' => 'string', 'default' => 'Within 24–48 business hours'],
                'steps'                => ['type' => 'string', 'default' => "01 | Share your idea | Tell us about your business, goals and project requirements.\n02 | Initial review | We'll review the information you provide to understand the project.\n03 | Start a conversation | If the project is a suitable fit, we'll discuss the next steps."],
            ],
        ],
    ];
}

add_action('init', function () {
    $definitions = color_vision_get_contact_block_definitions();
    foreach ($definitions as $slug => $def) {
        register_block_type("colorvision/{$slug}", [
            'api_version'     => 2,
            'category'        => 'color-vision-contact',
            'attributes'      => $def['attributes'],
            'render_callback' => '__return_empty_string',
        ]);
    }
});

// -----------------------------------------------------------------------------
// 4. PARSE & FORMAT CONTACT US BLOCKS FOR HEADLESS NEXT.JS
// -----------------------------------------------------------------------------
function color_vision_format_contact_blocks($post_id = null) {
    if (!$post_id) {
        $contact_page = get_page_by_path('contact');
        $post_id = $contact_page ? $contact_page->ID : 6;
    }

    $post = get_post($post_id);
    $sections = [];

    if ($post && !empty($post->post_content)) {
        $raw_blocks = parse_blocks($post->post_content);
        foreach ($raw_blocks as $block) {
            $name = $block['blockName'];
            if (!$name || strpos($name, 'colorvision/contact-') !== 0) {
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
// 5. BIDIRECTIONAL SYNC: SAVE CONTACT BLOCKS ATTRIBUTES TO POST META
// -----------------------------------------------------------------------------
add_action('save_post_page', function ($post_id, $post, $update) {
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }
    if (wp_is_post_revision($post_id)) {
        return;
    }

    // Only process the Contact page (ID 6 or slug 'contact')
    if ($post->post_name !== 'contact' && (int)$post_id !== 6) {
        return;
    }

    if (empty($post->post_content)) {
        return;
    }

    $raw_blocks = parse_blocks($post->post_content);
    foreach ($raw_blocks as $block) {
        $name = $block['blockName'];
        if (!$name || strpos($name, 'colorvision/contact-') !== 0) {
            continue;
        }

        $attrs = $block['attrs'] ?: [];

        if ($name === 'colorvision/contact-hero') {
            if (isset($attrs['eyebrow'])) update_post_meta($post_id, 'hero_eyebrow', sanitize_text_field($attrs['eyebrow']));
            if (isset($attrs['headingLine1'])) update_post_meta($post_id, 'hero_heading1', sanitize_text_field($attrs['headingLine1']));
            if (isset($attrs['headingLine2'])) update_post_meta($post_id, 'hero_heading2', sanitize_text_field($attrs['headingLine2']));
            if (isset($attrs['description'])) update_post_meta($post_id, 'hero_description', sanitize_textarea_field($attrs['description']));
            if (isset($attrs['headingTextBefore'])) update_post_meta($post_id, 'hero_heading_before', sanitize_text_field($attrs['headingTextBefore']));
            if (isset($attrs['highlightedText'])) update_post_meta($post_id, 'hero_highlighted_text', sanitize_text_field($attrs['highlightedText']));
            if (isset($attrs['headingTextAfter'])) update_post_meta($post_id, 'hero_heading_after', sanitize_text_field($attrs['headingTextAfter']));
            if (isset($attrs['highlightStyle'])) update_post_meta($post_id, 'hero_highlight_style', sanitize_text_field($attrs['highlightStyle']));
            if (isset($attrs['highlightColor'])) update_post_meta($post_id, 'hero_highlight_color', sanitize_text_field($attrs['highlightColor']));
            if (isset($attrs['underlineColor'])) update_post_meta($post_id, 'hero_underline_color', sanitize_text_field($attrs['underlineColor']));
            if (isset($attrs['enableUnderline'])) update_post_meta($post_id, 'hero_enable_underline', !empty($attrs['enableUnderline']) ? '1' : '0');
        }

        if ($name === 'colorvision/contact-channels') {
            if (isset($attrs['heading'])) update_post_meta($post_id, 'info_heading', sanitize_text_field($attrs['heading']));
            if (isset($attrs['primaryEmail'])) update_post_meta($post_id, 'email', sanitize_email($attrs['primaryEmail']));
            if (isset($attrs['secondaryEmail'])) update_post_meta($post_id, 'secondary_email', sanitize_email($attrs['secondaryEmail']));
            if (isset($attrs['phone'])) update_post_meta($post_id, 'phone', sanitize_text_field($attrs['phone']));
            if (isset($attrs['whatsappNumber'])) update_post_meta($post_id, 'whatsapp_number', sanitize_text_field($attrs['whatsappNumber']));
            if (isset($attrs['whatsappUrl'])) update_post_meta($post_id, 'whatsapp_url', esc_url_raw($attrs['whatsappUrl']));
            if (isset($attrs['location'])) update_post_meta($post_id, 'location', sanitize_text_field($attrs['location']));
            if (isset($attrs['businessHours'])) update_post_meta($post_id, 'business_hours', sanitize_text_field($attrs['businessHours']));
            if (isset($attrs['linkedinUrl'])) update_post_meta($post_id, 'linkedin_url', esc_url_raw($attrs['linkedinUrl']));
            if (isset($attrs['behanceUrl'])) update_post_meta($post_id, 'behance_url', esc_url_raw($attrs['behanceUrl']));
            if (isset($attrs['facebookUrl'])) update_post_meta($post_id, 'facebook_url', esc_url_raw($attrs['facebookUrl']));
            if (isset($attrs['instagramUrl'])) update_post_meta($post_id, 'instagram_url', esc_url_raw($attrs['instagramUrl']));
            if (isset($attrs['dribbbleUrl'])) update_post_meta($post_id, 'dribbble_url', esc_url_raw($attrs['dribbbleUrl']));
            if (isset($attrs['websiteUrl'])) update_post_meta($post_id, 'website_url', esc_url_raw($attrs['websiteUrl']));
        }

        if ($name === 'colorvision/contact-form') {
            if (isset($attrs['heading'])) update_post_meta($post_id, 'form_heading', sanitize_text_field($attrs['heading']));
            if (isset($attrs['description'])) update_post_meta($post_id, 'form_description', sanitize_textarea_field($attrs['description']));
            if (isset($attrs['nameLabel'])) update_post_meta($post_id, 'form_name_label', sanitize_text_field($attrs['nameLabel']));
            if (isset($attrs['emailLabel'])) update_post_meta($post_id, 'form_email_label', sanitize_text_field($attrs['emailLabel']));
            if (isset($attrs['companyLabel'])) update_post_meta($post_id, 'form_company_label', sanitize_text_field($attrs['companyLabel']));
            if (isset($attrs['serviceLabel'])) update_post_meta($post_id, 'form_service_label', sanitize_text_field($attrs['serviceLabel']));
            if (isset($attrs['budgetLabel'])) update_post_meta($post_id, 'form_budget_label', sanitize_text_field($attrs['budgetLabel']));
            if (isset($attrs['detailsLabel'])) update_post_meta($post_id, 'form_details_label', sanitize_text_field($attrs['detailsLabel']));
            if (isset($attrs['submitButtonLabel'])) update_post_meta($post_id, 'form_submit_label', sanitize_text_field($attrs['submitButtonLabel']));
            if (isset($attrs['successMessage'])) update_post_meta($post_id, 'form_success_message', sanitize_textarea_field($attrs['successMessage']));
            if (isset($attrs['errorMessage'])) update_post_meta($post_id, 'form_error_message', sanitize_textarea_field($attrs['errorMessage']));
            if (isset($attrs['recipientEmail'])) update_post_meta($post_id, 'form_recipient_email', sanitize_email($attrs['recipientEmail']));
        }

        if ($name === 'colorvision/contact-workflow') {
            if (isset($attrs['heading'])) update_post_meta($post_id, 'workflow_heading', sanitize_text_field($attrs['heading']));
            if (isset($attrs['expectedResponseTime'])) update_post_meta($post_id, 'workflow_response_time', sanitize_text_field($attrs['expectedResponseTime']));
            if (isset($attrs['steps'])) update_post_meta($post_id, 'workflow_steps', sanitize_textarea_field($attrs['steps']));
        }
    }
}, 20, 3);

// -----------------------------------------------------------------------------
// 6. REST API & GRAPHQL EXPOSURE
// -----------------------------------------------------------------------------
add_action('rest_api_init', function () {
    register_rest_field('page', 'contact_sections', [
        'get_callback' => function ($post_arr) {
            return color_vision_format_contact_blocks($post_arr['id']);
        },
        'schema' => null,
    ]);

    register_rest_route('colorvision/v1', '/contact-sections', [
        'methods'             => 'GET',
        'callback'            => function () {
            return color_vision_format_contact_blocks();
        },
        'permission_callback' => '__return_true',
    ]);
});

add_action('graphql_register_types', function () {
    register_graphql_field('Page', 'contactSectionsJson', [
        'type'        => 'String',
        'description' => 'Serialized JSON string of the 4 dynamic Contact Us sections for Next.js',
        'resolve'     => function ($root) {
            $sections = color_vision_format_contact_blocks($root->ID);
            return wp_json_encode($sections);
        },
    ]);
});

// -----------------------------------------------------------------------------
// 7. AUTO-SEED & SAFE PRE-MIGRATION BACKUP FOR PAGE 6
// -----------------------------------------------------------------------------
add_action('init', function () {
    if (get_option('cv_contact_seeded_v1')) {
        return;
    }

    $contact_page = get_post(6);
    if (!$contact_page) {
        $contact_page = get_page_by_path('contact');
    }
    if (!$contact_page) {
        return;
    }

    // 7A. Store pre-migration backup safely in database options only (never webroot)
    if (!get_option('cv_contact_meta_backup')) {
        $meta = get_post_meta($contact_page->ID);
        $backup_payload = [
            'backup_created_at' => current_time('mysql'),
            'post_id'           => $contact_page->ID,
            'post_title'        => $contact_page->post_title,
            'meta'              => $meta,
        ];
        update_option('cv_contact_meta_backup', $backup_payload, false);
    }

    // 7B. Populate initial Gutenberg blocks if post_content is empty
    if (empty(trim($contact_page->post_content))) {
        // Read existing postmeta so no database content is lost
        $eyebrow  = get_post_meta($contact_page->ID, 'hero_eyebrow', true) ?: 'START A CONVERSATION / CONTACT';
        $h1       = get_post_meta($contact_page->ID, 'hero_heading1', true) ?: 'Have an idea?';
        $h2       = get_post_meta($contact_page->ID, 'hero_heading2', true) ?: "Let's make it matter.";
        $desc     = get_post_meta($contact_page->ID, 'hero_description', true) ?: "Tell us about your project, the challenge you're facing or the experience you want to create. Let's start with a conversation and explore what's possible.";
        $email    = get_post_meta($contact_page->ID, 'email', true) ?: 'info@colorvision.lk';
        $phone    = get_post_meta($contact_page->ID, 'phone', true) ?: '+94 76 142 8445';
        $wa_url   = get_post_meta($contact_page->ID, 'whatsapp_url', true) ?: 'https://wa.me/94761428445';
        $location = get_post_meta($contact_page->ID, 'location', true) ?: 'Colombo, Sri Lanka';
        $f_h      = get_post_meta($contact_page->ID, 'form_heading', true) ?: 'Tell us about your project.';
        $f_desc   = get_post_meta($contact_page->ID, 'form_description', true) ?: "Share a few details about what you're working on. The more we understand your goals, the better we can understand how to help.";

        $hero_attrs = [
            'eyebrow'           => $eyebrow,
            'headingLine1'      => $h1,
            'headingLine2'      => $h2,
            'description'       => $desc,
            'headingTextBefore' => $h1,
            'highlightedText'   => $h2,
            'headingTextAfter'  => '',
            'highlightStyle'    => 'text-color-underline',
            'highlightColor'    => '#FF5108',
            'enableUnderline'   => true,
            'underlineColor'    => '#FF5108',
        ];

        $channels_attrs = [
            'heading'        => 'Prefer a direct conversation?',
            'primaryEmail'   => $email,
            'secondaryEmail' => '',
            'phone'          => $phone,
            'whatsappNumber' => $phone,
            'whatsappUrl'    => $wa_url,
            'location'       => $location,
            'businessHours'  => 'Mon – Fri: 9:00 AM – 6:00 PM (GMT+5:30)',
            'linkedinUrl'    => 'https://linkedin.com/company/colorvision',
            'behanceUrl'     => 'https://behance.net/colorvision',
            'facebookUrl'    => '',
            'instagramUrl'   => 'https://instagram.com/colorvision',
            'dribbbleUrl'    => 'https://dribbble.com/colorvision',
            'websiteUrl'     => '',
        ];

        $form_attrs = [
            'heading'           => $f_h,
            'description'       => $f_desc,
            'nameLabel'         => 'Your Full Name',
            'emailLabel'        => 'Email Address',
            'companyLabel'      => 'Company / Brand Name (Optional)',
            'serviceLabel'      => 'What services do you need?',
            'serviceOptions'    => "Brand Identity Design\nUI/UX Design\nDigital Product Design\nWeb Design\nDesign Systems\nVisual Communication\nSomething Else",
            'budgetLabel'       => 'Project Budget Range',
            'budgetOptions'     => "< $5,000\n$5,000 – $10,000\n$10,000 – $25,000\n$25,000+\nFlexible / Undisclosed",
            'detailsLabel'      => 'Tell us about your project',
            'submitButtonLabel' => 'Send Project Inquiry',
            'successMessage'    => 'Thank you. Your inquiry has been received. We will review your project and get back to you soon.',
            'errorMessage'      => 'Something went wrong sending your inquiry. Please reach out to us directly via email or WhatsApp.',
            'recipientEmail'    => '',
        ];

        $workflow_attrs = [
            'heading'              => 'What happens next?',
            'expectedResponseTime' => 'Within 24–48 business hours',
            'steps'                => "01 | Share your idea | Tell us about your business, goals and project requirements.\n02 | Initial review | We'll review the information you provide to understand the project.\n03 | Start a conversation | If the project is a suitable fit, we'll discuss the next steps.",
        ];

        $json_flags = JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE;
        $blocks_markup = '';
        $blocks_markup .= "<!-- wp:colorvision/contact-hero " . wp_json_encode($hero_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/contact-channels " . wp_json_encode($channels_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/contact-form " . wp_json_encode($form_attrs, $json_flags) . " /-->\n\n";
        $blocks_markup .= "<!-- wp:colorvision/contact-workflow " . wp_json_encode($workflow_attrs, $json_flags) . " /-->\n";

        wp_update_post([
            'ID'           => $contact_page->ID,
            'post_content' => wp_slash($blocks_markup),
        ]);
    }

    update_option('cv_contact_seeded_v1', true, false);
});
