<?php
/**
 * Global Site Settings (Zero-Cost Alternative to ACF Pro Options Page)
 *
 * Implemented using WordPress Core Settings API.
 * Provides an administrative page and REST API endpoint for global site settings.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER SETTINGS
// -----------------------------------------------------------------------------
add_action('admin_init', function () {
    register_setting('color_vision_settings_group', 'cv_brand_name', ['default' => 'Color Vision']);
    register_setting('color_vision_settings_group', 'cv_tagline', ['default' => 'Design That Matters.']);
    register_setting('color_vision_settings_group', 'cv_logo_url', ['default' => '/logo.png']);
    register_setting('color_vision_settings_group', 'cv_email', ['default' => 'info@colorvision.lk']);
    register_setting('color_vision_settings_group', 'cv_phone', ['default' => '+94 76 142 8445']);
    register_setting('color_vision_settings_group', 'cv_whatsapp_url', ['default' => 'https://wa.me/94761428445']);
    register_setting('color_vision_settings_group', 'cv_location', ['default' => 'Colombo, Sri Lanka']);
    register_setting('color_vision_settings_group', 'cv_footer_description', [
        'default' => 'Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.'
    ]);
    register_setting('color_vision_settings_group', 'cv_footer_statement', ['default' => 'Ideas, made clear.']);
    register_setting('color_vision_settings_group', 'cv_copyright_text', ['default' => '© Color Vision. All rights reserved.']);
    
    // Social Links
    register_setting('color_vision_settings_group', 'cv_social_instagram', ['default' => 'https://instagram.com/colorvision']);
    register_setting('color_vision_settings_group', 'cv_social_linkedin', ['default' => 'https://linkedin.com/company/colorvision']);
    register_setting('color_vision_settings_group', 'cv_social_behance', ['default' => 'https://behance.net/colorvision']);
    register_setting('color_vision_settings_group', 'cv_social_dribbble', ['default' => 'https://dribbble.com/colorvision']);
});

// -----------------------------------------------------------------------------
// 2. ADMIN MENU PAGE
// -----------------------------------------------------------------------------
add_action('admin_menu', function () {
    add_menu_page(
        'Site Settings',
        'Site Settings',
        'manage_options',
        'color-vision-settings',
        'color_vision_render_settings_page',
        'dashicons-admin-generic',
        30
    );
});

function color_vision_render_settings_page() {
    ?>
    <div class="wrap" style="max-width: 800px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <h1 style="margin-bottom: 24px; font-weight: 700;">Color Vision — Global Site Settings</h1>
        <p style="color: #666; margin-bottom: 24px;">Manage studio branding, contact details, social handles, and footer content consumed by the Next.js frontend.</p>

        <form method="post" action="options.php" style="background: #fff; padding: 24px; border-radius: 8px; border: 1px solid #ccd0d4;">
            <?php settings_fields('color_vision_settings_group'); ?>
            <?php do_settings_sections('color_vision_settings_group'); ?>

            <h2 style="font-size: 16px; border-bottom: 1px solid #eee; padding-bottom: 8px;">Studio Identity & Branding</h2>
            <table class="form-table">
                <tr>
                    <th scope="row"><label for="cv_brand_name">Brand Name</label></th>
                    <td><input type="text" id="cv_brand_name" name="cv_brand_name" value="<?php echo esc_attr(get_option('cv_brand_name', 'Color Vision')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_tagline">Tagline</label></th>
                    <td><input type="text" id="cv_tagline" name="cv_tagline" value="<?php echo esc_attr(get_option('cv_tagline', 'Design That Matters.')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_logo_url">Custom Logo URL</label></th>
                    <td><input type="text" id="cv_logo_url" name="cv_logo_url" value="<?php echo esc_attr(get_option('cv_logo_url', '/logo.png')); ?>" class="regular-text" placeholder="/logo.png or https://..." /></td>
                </tr>
            </table>

            <h2 style="font-size: 16px; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-top: 32px;">Contact Information</h2>
            <table class="form-table">
                <tr>
                    <th scope="row"><label for="cv_email">Primary Email</label></th>
                    <td><input type="email" id="cv_email" name="cv_email" value="<?php echo esc_attr(get_option('cv_email', 'info@colorvision.lk')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_phone">Phone Number</label></th>
                    <td><input type="text" id="cv_phone" name="cv_phone" value="<?php echo esc_attr(get_option('cv_phone', '+94 76 142 8445')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_whatsapp_url">WhatsApp Direct URL</label></th>
                    <td><input type="url" id="cv_whatsapp_url" name="cv_whatsapp_url" value="<?php echo esc_attr(get_option('cv_whatsapp_url', 'https://wa.me/94761428445')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_location">Studio Location</label></th>
                    <td><input type="text" id="cv_location" name="cv_location" value="<?php echo esc_attr(get_option('cv_location', 'Colombo, Sri Lanka')); ?>" class="regular-text" /></td>
                </tr>
            </table>

            <h2 style="font-size: 16px; border-bottom: 1px solid #eee; padding-bottom: 8px; margin-top: 32px;">Footer & Social Links</h2>
            <table class="form-table">
                <tr>
                    <th scope="row"><label for="cv_footer_statement">Footer Statement</label></th>
                    <td><input type="text" id="cv_footer_statement" name="cv_footer_statement" value="<?php echo esc_attr(get_option('cv_footer_statement', 'Ideas, made clear.')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_footer_description">Footer Description</label></th>
                    <td><textarea id="cv_footer_description" name="cv_footer_description" rows="3" class="large-text"><?php echo esc_textarea(get_option('cv_footer_description')); ?></textarea></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_copyright_text">Copyright Notice</label></th>
                    <td><input type="text" id="cv_copyright_text" name="cv_copyright_text" value="<?php echo esc_attr(get_option('cv_copyright_text', '© Color Vision. All rights reserved.')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_social_instagram">Instagram URL</label></th>
                    <td><input type="url" id="cv_social_instagram" name="cv_social_instagram" value="<?php echo esc_attr(get_option('cv_social_instagram', 'https://instagram.com/colorvision')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_social_linkedin">LinkedIn URL</label></th>
                    <td><input type="url" id="cv_social_linkedin" name="cv_social_linkedin" value="<?php echo esc_attr(get_option('cv_social_linkedin', 'https://linkedin.com/company/colorvision')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_social_behance">Behance URL</label></th>
                    <td><input type="url" id="cv_social_behance" name="cv_social_behance" value="<?php echo esc_attr(get_option('cv_social_behance', 'https://behance.net/colorvision')); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th scope="row"><label for="cv_social_dribbble">Dribbble URL</label></th>
                    <td><input type="url" id="cv_social_dribbble" name="cv_social_dribbble" value="<?php echo esc_attr(get_option('cv_social_dribbble', 'https://dribbble.com/colorvision')); ?>" class="regular-text" /></td>
                </tr>
            </table>

            <?php submit_button('Save Site Settings'); ?>
        </form>
    </div>
    <?php
}

// -----------------------------------------------------------------------------
// 3. REST API ENDPOINT: GET /wp-json/colorvision/v1/settings
// -----------------------------------------------------------------------------
add_action('rest_api_init', function () {
    register_rest_route('colorvision/v1', '/settings', [
        'methods'  => 'GET',
        'callback' => 'color_vision_get_site_settings_rest',
        'permission_callback' => '__return_true',
    ]);
});

function color_vision_get_site_settings_rest() {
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
        'socialLinks'       => [
            'instagram' => get_option('cv_social_instagram', 'https://instagram.com/colorvision'),
            'linkedin'  => get_option('cv_social_linkedin', 'https://linkedin.com/company/colorvision'),
            'behance'   => get_option('cv_social_behance', 'https://behance.net/colorvision'),
            'dribbble'  => get_option('cv_social_dribbble', 'https://dribbble.com/colorvision'),
        ]
    ];
}
