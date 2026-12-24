<?php
/**
 * Global Site Settings (Zero-Cost Alternative to ACF Pro Options Page)
 *
 * Implemented using WordPress Core Settings API with explicit sanitization callbacks,
 * grouped cards, media-library logo picker, and helpful editor descriptions.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. REGISTER SETTINGS WITH SANITIZATION
// -----------------------------------------------------------------------------
add_action('admin_init', function () {
    register_setting('color_vision_settings_group', 'cv_brand_name', [
        'default'           => 'Color Vision',
        'sanitize_callback' => 'sanitize_text_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_tagline', [
        'default'           => 'Design That Matters.',
        'sanitize_callback' => 'sanitize_text_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_logo_url', [
        'default'           => '/logo.png',
        'sanitize_callback' => 'sanitize_text_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_email', [
        'default'           => 'info@colorvision.lk',
        'sanitize_callback' => 'sanitize_email',
    ]);
    register_setting('color_vision_settings_group', 'cv_phone', [
        'default'           => '+94 76 142 8445',
        'sanitize_callback' => 'sanitize_text_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_whatsapp_url', [
        'default'           => 'https://wa.me/94761428445',
        'sanitize_callback' => 'esc_url_raw',
    ]);
    register_setting('color_vision_settings_group', 'cv_location', [
        'default'           => 'Colombo, Sri Lanka',
        'sanitize_callback' => 'sanitize_text_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_footer_description', [
        'default'           => 'Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.',
        'sanitize_callback' => 'sanitize_textarea_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_footer_statement', [
        'default'           => 'Ideas, made clear.',
        'sanitize_callback' => 'sanitize_text_field',
    ]);
    register_setting('color_vision_settings_group', 'cv_copyright_text', [
        'default'           => '© Color Vision. All rights reserved.',
        'sanitize_callback' => 'sanitize_text_field',
    ]);

    // Social Links
    register_setting('color_vision_settings_group', 'cv_social_instagram', [
        'default'           => 'https://instagram.com/colorvision',
        'sanitize_callback' => 'esc_url_raw',
    ]);
    register_setting('color_vision_settings_group', 'cv_social_linkedin', [
        'default'           => 'https://linkedin.com/company/colorvision',
        'sanitize_callback' => 'esc_url_raw',
    ]);
    register_setting('color_vision_settings_group', 'cv_social_behance', [
        'default'           => 'https://behance.net/colorvision',
        'sanitize_callback' => 'esc_url_raw',
    ]);
    register_setting('color_vision_settings_group', 'cv_social_dribbble', [
        'default'           => 'https://dribbble.com/colorvision',
        'sanitize_callback' => 'esc_url_raw',
    ]);
});

// -----------------------------------------------------------------------------
// 2. ADMIN MENU PAGE
// -----------------------------------------------------------------------------
add_action('admin_menu', function () {
    add_menu_page(
        'Global Site Settings',
        'Global Site Settings',
        'manage_options',
        'color-vision-settings',
        'color_vision_render_settings_page',
        'dashicons-admin-generic',
        30
    );
});

function color_vision_render_settings_page() {
    if (!current_user_can('manage_options')) {
        return;
    }
    $footer_desc_default = 'Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.';
    ?>
    <div class="wrap cv-settings-wrap">
        <div class="cv-settings-page-header">
            <span class="cv-dashboard-eyebrow">WEBSITE SETTINGS</span>
            <h1>Color Vision — Global Site Settings</h1>
            <p class="cv-text-muted">Manage sitewide branding, header/footer contact details, social links, and legal notices consumed by your live website.</p>
        </div>

        <?php settings_errors('color_vision_settings_group'); ?>

        <div class="cv-notice-info" role="note">
            <strong>Where these settings apply:</strong>
            Values saved here control your website <strong>Header Logo, Footer CTA, Floating WhatsApp Button, and Legal Contact Cards</strong>.
            Copy and labels specifically on the <code>/contact</code> page are managed in <strong>Pages &rarr; Contact Page</strong>.
        </div>

        <form method="post" action="options.php" class="cv-settings-form">
            <?php settings_fields('color_vision_settings_group'); ?>
            <?php do_settings_sections('color_vision_settings_group'); ?>

            <!-- 1. Brand Identity -->
            <section class="cv-settings-card" aria-labelledby="cv-sec-brand">
                <h2 id="cv-sec-brand" class="cv-settings-card-title">1. Brand Identity</h2>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="cv_brand_name">Brand Name</label></th>
                        <td>
                            <input type="text" id="cv_brand_name" name="cv_brand_name" value="<?php echo esc_attr(get_option('cv_brand_name', 'Color Vision')); ?>" class="regular-text" />
                            <p class="description">Displayed in browser metadata, logo alt text, and structured schema.</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_tagline">Studio Tagline</label></th>
                        <td>
                            <input type="text" id="cv_tagline" name="cv_tagline" value="<?php echo esc_attr(get_option('cv_tagline', 'Design That Matters.')); ?>" class="regular-text" />
                            <p class="description">Short brand statement used in metadata and summaries.</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_logo_url">Header Logo Image URL</label></th>
                        <td>
                            <div class="cv-media-input-row">
                                <input type="text" id="cv_logo_url" name="cv_logo_url" value="<?php echo esc_attr(get_option('cv_logo_url', '/logo.png')); ?>" class="regular-text" placeholder="/logo.png or https://..." />
                                <button type="button" id="cv_pick_logo_btn" class="button button-secondary">Choose from Media Library</button>
                            </div>
                            <p class="description">Recommended: transparent SVG or high-DPI horizontal PNG (e.g. <code>300&times;97px</code>). Default asset: <code>/logo.png</code>.</p>
                        </td>
                    </tr>
                </table>
            </section>

            <!-- 2. Contact Information -->
            <section class="cv-settings-card" aria-labelledby="cv-sec-contact">
                <h2 id="cv-sec-contact" class="cv-settings-card-title">2. Contact Information</h2>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="cv_email">Public Studio Email</label></th>
                        <td>
                            <input type="email" id="cv_email" name="cv_email" value="<?php echo esc_attr(get_option('cv_email', 'info@colorvision.lk')); ?>" class="regular-text" />
                            <p class="description">Displayed publicly in the website footer and legal contact cards.</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_phone">Phone Number</label></th>
                        <td>
                            <input type="text" id="cv_phone" name="cv_phone" value="<?php echo esc_attr(get_option('cv_phone', '+94 76 142 8445')); ?>" class="regular-text" />
                            <p class="description">Include international dialing code (for example <code>+94 76 142 8445</code>).</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_whatsapp_url">WhatsApp Chat Link</label></th>
                        <td>
                            <input type="url" id="cv_whatsapp_url" name="cv_whatsapp_url" value="<?php echo esc_attr(get_option('cv_whatsapp_url', 'https://wa.me/94761428445')); ?>" class="regular-text" placeholder="https://wa.me/94761428445" />
                            <p class="description">Full <code>https://wa.me/</code> URL used by the floating WhatsApp button and footer.</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_location">Studio Location</label></th>
                        <td>
                            <input type="text" id="cv_location" name="cv_location" value="<?php echo esc_attr(get_option('cv_location', 'Colombo, Sri Lanka')); ?>" class="regular-text" />
                        </td>
                    </tr>
                </table>
            </section>

            <!-- 3. Social Media Links -->
            <section class="cv-settings-card" aria-labelledby="cv-sec-socials">
                <h2 id="cv-sec-socials" class="cv-settings-card-title">3. Social Media Links</h2>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="cv_social_instagram">Instagram URL</label></th>
                        <td><input type="url" id="cv_social_instagram" name="cv_social_instagram" value="<?php echo esc_attr(get_option('cv_social_instagram', 'https://instagram.com/colorvision')); ?>" class="regular-text" placeholder="https://instagram.com/..." /></td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_social_linkedin">LinkedIn URL</label></th>
                        <td><input type="url" id="cv_social_linkedin" name="cv_social_linkedin" value="<?php echo esc_attr(get_option('cv_social_linkedin', 'https://linkedin.com/company/colorvision')); ?>" class="regular-text" placeholder="https://linkedin.com/company/..." /></td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_social_behance">Behance URL</label></th>
                        <td><input type="url" id="cv_social_behance" name="cv_social_behance" value="<?php echo esc_attr(get_option('cv_social_behance', 'https://behance.net/colorvision')); ?>" class="regular-text" placeholder="https://behance.net/..." /></td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_social_dribbble">Dribbble URL</label></th>
                        <td><input type="url" id="cv_social_dribbble" name="cv_social_dribbble" value="<?php echo esc_attr(get_option('cv_social_dribbble', 'https://dribbble.com/colorvision')); ?>" class="regular-text" placeholder="https://dribbble.com/..." /></td>
                    </tr>
                </table>
            </section>

            <!-- 4. Footer Content -->
            <section class="cv-settings-card" aria-labelledby="cv-sec-footer">
                <h2 id="cv-sec-footer" class="cv-settings-card-title">4. Footer Content</h2>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="cv_footer_statement">Footer Statement</label></th>
                        <td>
                            <input type="text" id="cv_footer_statement" name="cv_footer_statement" value="<?php echo esc_attr(get_option('cv_footer_statement', 'Ideas, made clear.')); ?>" class="regular-text" />
                            <p class="description">Stored for schema/metadata parity with the studio positioning statement.</p>
                        </td>
                    </tr>
                    <tr>
                        <th scope="row"><label for="cv_footer_description">Footer Description</label></th>
                        <td>
                            <textarea id="cv_footer_description" name="cv_footer_description" rows="3" class="large-text"><?php echo esc_textarea(get_option('cv_footer_description', $footer_desc_default)); ?></textarea>
                            <p class="description">Studio summary stored in GraphQL/REST for metadata and editorial previews.</p>
                        </td>
                    </tr>
                </table>
            </section>

            <!-- 5. Legal & Copyright -->
            <section class="cv-settings-card" aria-labelledby="cv-sec-legal">
                <h2 id="cv-sec-legal" class="cv-settings-card-title">5. Legal &amp; Copyright</h2>
                <table class="form-table" role="presentation">
                    <tr>
                        <th scope="row"><label for="cv_copyright_text">Copyright Notice</label></th>
                        <td>
                            <input type="text" id="cv_copyright_text" name="cv_copyright_text" value="<?php echo esc_attr(get_option('cv_copyright_text', '© ' . date('Y') . ' Color Vision. All rights reserved.')); ?>" class="regular-text" />
                            <p class="description">Displayed at the bottom of the website footer (e.g. <code>&copy; 2026 Color Vision. All rights reserved.</code>).</p>
                        </td>
                    </tr>
                </table>
            </section>

            <div class="cv-settings-submit">
                <?php submit_button('Save Global Site Settings', 'primary large', 'submit', false); ?>
            </div>
        </form>
    </div>
    <script>
    (function() {
        var btn = document.getElementById('cv_pick_logo_btn');
        var input = document.getElementById('cv_logo_url');
        if (!btn || !input || typeof wp === 'undefined' || !wp.media) return;
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            var frame = wp.media({
                title: 'Select Header Logo Image',
                button: { text: 'Use This Logo' },
                multiple: false
            });
            frame.on('select', function() {
                var attachment = frame.state().get('selection').first().toJSON();
                if (attachment && attachment.url) {
                    input.value = attachment.url;
                }
            });
            frame.open();
        });
    })();
    </script>
    <?php
}

// -----------------------------------------------------------------------------
// 3. REST API ENDPOINT: GET /wp-json/colorvision/v1/settings
// -----------------------------------------------------------------------------
add_action('rest_api_init', function () {
    register_rest_route('colorvision/v1', '/settings', [
        'methods'             => 'GET',
        'callback'            => 'color_vision_get_site_settings_rest',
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
