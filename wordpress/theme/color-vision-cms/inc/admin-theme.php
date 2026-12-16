<?php
/**
 * Color Vision Headless CMS — Admin Experience & Light Theme Engine
 *
 * Implements a complete light design system, restructured navigation hierarchy,
 * custom studio dashboard overview, enhanced post list tables, and Gutenberg editor
 * layout stabilization.
 *
 * Strictly follows docs/zero-cost-policy.md ($0 budget, 100% WordPress Core APIs).
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. ENQUEUE ADMIN LIGHT THEME STYLESHEET & EDITOR ASSETS
// -----------------------------------------------------------------------------
add_action('admin_enqueue_scripts', function () {
    $css_path = get_template_directory() . '/assets/admin-light-theme.css';
    $css_uri  = get_template_directory_uri() . '/assets/admin-light-theme.css';

    if (file_exists($css_path)) {
        wp_enqueue_style(
            'color-vision-admin-light-theme',
            $css_uri,
            ['dashicons'],
            filemtime($css_path)
        );
    }
});

add_action('enqueue_block_editor_assets', function () {
    $css_path = get_template_directory() . '/assets/admin-light-theme.css';
    $css_uri  = get_template_directory_uri() . '/assets/admin-light-theme.css';

    if (file_exists($css_path)) {
        wp_enqueue_style(
            'color-vision-editor-light-theme',
            $css_uri,
            [],
            filemtime($css_path)
        );
    }

    // Stabilize Gutenberg layout and default editor preferences
    wp_add_inline_script(
        'wp-edit-post',
        "(function() {
            window.addEventListener('load', function() {
                try {
                    // Automatically expand Gutenberg bottom Meta Boxes drawer if present and collapsed
                    function ensureMetaBoxesExpanded() {
                        var mbButtons = document.querySelectorAll('.edit-post-meta-boxes-area button, .edit-post-meta-boxes-area__toggle');
                        for (var i = 0; i < mbButtons.length; i++) {
                            var btn = mbButtons[i];
                            if (btn && btn.getAttribute('aria-expanded') === 'false') {
                                btn.click();
                                break;
                            }
                        }
                    }
                    setTimeout(ensureMetaBoxesExpanded, 500);
                    setTimeout(ensureMetaBoxesExpanded, 1500);
                } catch(e) {}
            });
        })();",
        'after'
    );
});

// -----------------------------------------------------------------------------
// 2. SIMPLIFIED ADMIN NAVIGATION & MENU HIERARCHY
// -----------------------------------------------------------------------------
add_filter('custom_menu_order', '__return_true');
add_filter('menu_order', function ($menu_order) {
    // Target Navigation Architecture:
    // Dashboard -> Content (Pages, Projects, Services, Testimonials, Process, FAQs) ->
    // Configuration (Site Settings, Media) -> Administration (Appearance, Plugins, Users, Tools, Settings)
    $custom_order = [
        'index.php',                         // Dashboard
        'separator-content',                 // Group: CONTENT
        'edit.php?post_type=page',           // Pages
        'edit.php?post_type=projects',       // Projects
        'edit.php?post_type=services',       // Services
        'edit.php?post_type=testimonials',   // Testimonials
        'edit.php?post_type=process_steps',  // Process Steps
        'edit.php?post_type=faqs',           // FAQs
        'separator-config',                  // Group: CONFIGURATION
        'color-vision-settings',             // Site Settings
        'upload.php',                        // Media
        'separator-admin',                   // Group: ADMINISTRATION
        'themes.php',                        // Appearance
        'plugins.php',                       // Plugins
        'users.php',                         // Users
        'tools.php',                         // Tools
        'options-general.php',               // Settings
    ];

    return $custom_order;
});

add_action('admin_menu', function () {
    global $menu, $submenu;

    // 1. Remove unnecessary blog / comment items for studio clarity
    remove_menu_page('edit.php');              // Standard blog posts (studio uses Pages and Projects)
    remove_menu_page('edit-comments.php');     // Comments (studio has no public comment stream)

    // 2. Add Group Separators with custom CSS hooks
    // Position 19: Content Separator
    $menu['19'] = ['', 'read', 'separator-content', '', 'wp-menu-separator separator-content'];
    // Position 29: Configuration Separator
    $menu['29'] = ['', 'read', 'separator-config', '', 'wp-menu-separator separator-config'];
    // Position 39: Administration Separator
    $menu['39'] = ['', 'read', 'separator-admin', '', 'wp-menu-separator separator-admin'];

    // 3. Add direct canonical page shortcuts under Pages submenu
    // Find canonical page IDs
    $home_page   = get_page_by_path('home');
    $about_page  = get_page_by_path('about');
    $contact_page = get_page_by_path('contact');
    $privacy_page = get_page_by_path('privacy-policy');
    $terms_page   = get_page_by_path('terms-and-conditions');

    if ($home_page) {
        add_submenu_page(
            'edit.php?post_type=page',
            'Edit Home',
            '— Home (Homepage)',
            'edit_pages',
            'post.php?post=' . $home_page->ID . '&action=edit'
        );
    }
    if ($about_page) {
        add_submenu_page(
            'edit.php?post_type=page',
            'Edit About Us',
            '— About Us',
            'edit_pages',
            'post.php?post=' . $about_page->ID . '&action=edit'
        );
    }
    if ($contact_page) {
        add_submenu_page(
            'edit.php?post_type=page',
            'Edit Contact',
            '— Contact',
            'edit_pages',
            'post.php?post=' . $contact_page->ID . '&action=edit'
        );
    }
    if ($privacy_page) {
        add_submenu_page(
            'edit.php?post_type=page',
            'Edit Privacy Policy',
            '— Privacy Policy',
            'edit_pages',
            'post.php?post=' . $privacy_page->ID . '&action=edit'
        );
    }
    if ($terms_page) {
        add_submenu_page(
            'edit.php?post_type=page',
            'Edit Terms & Conditions',
            '— Terms & Conditions',
            'edit_pages',
            'post.php?post=' . $terms_page->ID . '&action=edit'
        );
    }
}, 999);

// -----------------------------------------------------------------------------
// 3. COLOR VISION STUDIO CMS DASHBOARD
// -----------------------------------------------------------------------------
add_action('wp_dashboard_setup', function () {
    global $wp_meta_boxes;

    // Remove noisy default widgets
    remove_meta_box('dashboard_quick_press', 'dashboard', 'side');
    remove_meta_box('dashboard_recent_drafts', 'dashboard', 'side');
    remove_meta_box('dashboard_primary', 'dashboard', 'side'); // WordPress News
    remove_meta_box('dashboard_activity', 'dashboard', 'normal');
    remove_meta_box('dashboard_right_now', 'dashboard', 'normal');
    remove_meta_box('dashboard_site_health', 'dashboard', 'normal');

    // Add Color Vision Studio Overview Widget
    wp_add_dashboard_widget(
        'color_vision_studio_overview',
        'Color Vision — Studio Content Management Overview',
        'color_vision_render_studio_dashboard_widget'
    );
});

function color_vision_render_studio_dashboard_widget() {
    $counts_projects    = wp_count_posts('projects');
    $counts_services    = wp_count_posts('services');
    $counts_pages       = wp_count_posts('page');
    $counts_testimonials = wp_count_posts('testimonials');
    $counts_faqs        = wp_count_posts('faqs');
    $counts_process     = wp_count_posts('process_steps');

    $home_page    = get_page_by_path('home');
    $about_page   = get_page_by_path('about');
    $contact_page = get_page_by_path('contact');

    // Recent items query across studio types
    $recent_posts = get_posts([
        'post_type'      => ['page', 'projects', 'services', 'testimonials'],
        'posts_per_page' => 5,
        'post_status'    => 'any',
        'orderby'        => 'modified',
        'order'          => 'DESC',
    ]);

    $brand_name   = get_option('cv_brand_name', 'Color Vision');
    $email        = get_option('cv_email', 'info@colorvision.lk');
    $phone        = get_option('cv_phone', '+94 76 142 8445');
    $whatsapp_url = get_option('cv_whatsapp_url', 'https://wa.me/94761428445');
    $frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';
    ?>
    <div class="cv-dashboard-container">
        <!-- Studio Brand Header -->
        <div class="cv-dashboard-header">
            <div>
                <span class="cv-dashboard-eyebrow">HEADLESS CMS ADMINISTRATION</span>
                <h2 class="cv-dashboard-title"><?php echo esc_html($brand_name); ?> Creative Studio</h2>
                <p class="cv-dashboard-subtitle">Manage pages, case studies, services, and studio content connected to your Next.js application.</p>
            </div>
            <div class="cv-dashboard-actions">
                <a href="<?php echo esc_url($frontend_url); ?>" target="_blank" rel="noopener noreferrer" class="cv-btn cv-btn-secondary">
                    <span class="dashicons dashicons-external"></span> View Live Website
                </a>
            </div>
        </div>

        <!-- Quick Access Launchpad -->
        <div class="cv-dashboard-section">
            <h3 class="cv-section-title">Quick Action Launchpad</h3>
            <div class="cv-quick-grid">
                <?php if ($home_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $home_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-admin-home cv-card-icon"></span>
                    <span class="cv-card-title">Edit Homepage</span>
                    <span class="cv-card-desc">08 interactive sections</span>
                </a>
                <?php endif; ?>

                <?php if ($about_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $about_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-id-alt cv-card-icon"></span>
                    <span class="cv-card-title">Edit About Us</span>
                    <span class="cv-card-desc">Story & Founder Profile</span>
                </a>
                <?php endif; ?>

                <?php if ($contact_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $contact_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-email-alt cv-card-icon"></span>
                    <span class="cv-card-title">Edit Contact</span>
                    <span class="cv-card-desc">Inquiry details & forms</span>
                </a>
                <?php endif; ?>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=projects')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-portfolio cv-card-icon"></span>
                    <span class="cv-card-title">Manage Projects</span>
                    <span class="cv-card-desc"><?php echo intval($counts_projects->publish ?? 0); ?> published case studies</span>
                </a>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=services')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-admin-tools cv-card-icon"></span>
                    <span class="cv-card-title">Manage Services</span>
                    <span class="cv-card-desc"><?php echo intval($counts_services->publish ?? 0); ?> capabilities</span>
                </a>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=testimonials')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-testimonial cv-card-icon"></span>
                    <span class="cv-card-title">Manage Testimonials</span>
                    <span class="cv-card-desc"><?php echo intval($counts_testimonials->publish ?? 0); ?> client reviews</span>
                </a>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=faqs')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-editor-help cv-card-icon"></span>
                    <span class="cv-card-title">Manage FAQs</span>
                    <span class="cv-card-desc"><?php echo intval($counts_faqs->publish ?? 0); ?> answered questions</span>
                </a>

                <a href="<?php echo esc_url(admin_url('admin.php?page=color-vision-settings')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-admin-generic cv-card-icon"></span>
                    <span class="cv-card-title">Site Settings</span>
                    <span class="cv-card-desc">Brand, contact & footer</span>
                </a>
            </div>
        </div>

        <!-- Live Content Statistics -->
        <div class="cv-dashboard-section">
            <h3 class="cv-section-title">Published Content Summary</h3>
            <div class="cv-stats-grid">
                <div class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_projects->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Projects</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_projects->draft ?? 0); ?> drafts</span>
                </div>
                <div class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_services->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Services</span>
                    <span class="cv-stat-sub">Active in menu</span>
                </div>
                <div class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_process->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Process Steps</span>
                    <span class="cv-stat-sub">Methodology</span>
                </div>
                <div class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_testimonials->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Testimonials</span>
                    <span class="cv-stat-sub">Client feedback</span>
                </div>
                <div class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_faqs->publish ?? 0); ?></span>
                    <span class="cv-stat-label">FAQs</span>
                    <span class="cv-stat-sub">Knowledge items</span>
                </div>
                <div class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_pages->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Site Pages</span>
                    <span class="cv-stat-sub">Canonical routes</span>
                </div>
            </div>
        </div>

        <!-- Recently Modified Content Feed -->
        <div class="cv-dashboard-section">
            <h3 class="cv-section-title">Recently Modified Content</h3>
            <div class="cv-recent-table-wrap">
                <table class="cv-recent-table">
                    <thead>
                        <tr>
                            <th>Content Title</th>
                            <th>Type</th>
                            <th>Status</th>
                            <th>Last Modified</th>
                            <th style="text-align: right;">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (!empty($recent_posts)): ?>
                            <?php foreach ($recent_posts as $p): ?>
                                <?php
                                $post_type_obj = get_post_type_object($p->post_type);
                                $type_label    = $post_type_obj ? $post_type_obj->labels->singular_name : $p->post_type;
                                $time_diff     = human_time_diff(get_post_modified_time('U', false, $p), current_time('timestamp')) . ' ago';
                                $status_badge  = $p->post_status === 'publish' ? 'cv-badge-published' : 'cv-badge-draft';
                                ?>
                                <tr>
                                    <td>
                                        <a href="<?php echo esc_url(get_edit_post_link($p->ID)); ?>" class="cv-item-link">
                                            <strong><?php echo esc_html($p->post_title ?: 'Untitled (' . $p->ID . ')'); ?></strong>
                                        </a>
                                    </td>
                                    <td><span class="cv-type-pill"><?php echo esc_html($type_label); ?></span></td>
                                    <td><span class="cv-status-pill <?php echo esc_attr($status_badge); ?>"><?php echo esc_html(ucfirst($p->post_status)); ?></span></td>
                                    <td class="cv-text-muted"><?php echo esc_html($time_diff); ?></td>
                                    <td style="text-align: right;">
                                        <a href="<?php echo esc_url(get_edit_post_link($p->ID)); ?>" class="cv-table-btn">Edit</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php else: ?>
                            <tr>
                                <td colspan="5" style="text-align: center; color: #737B87; padding: 24px;">No recent content records found.</td>
                            </tr>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    <?php
}

// -----------------------------------------------------------------------------
// 4. ENHANCED PROJECTS LIST TABLE (Thumbnail, Category, Coming Soon Status)
// -----------------------------------------------------------------------------
add_filter('manage_projects_posts_columns', function ($columns) {
    $new_columns = [];
    $new_columns['cb']               = $columns['cb'];
    $new_columns['cv_thumb']         = 'Thumbnail';
    $new_columns['title']            = 'Project Title';
    $new_columns['cv_categories']    = 'Categories';
    $new_columns['cv_coming_soon']   = 'Display Status';
    $new_columns['cv_modified']      = 'Last Modified';
    $new_columns['date']             = $columns['date'] ?? 'Published Date';

    return $new_columns;
});

add_action('manage_projects_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_thumb') {
        if (has_post_thumbnail($post_id)) {
            echo get_the_post_thumbnail($post_id, [56, 40], ['style' => 'width: 56px; height: 40px; object-fit: cover; border-radius: 4px; border: 1px solid #E5E7EB;']);
        } else {
            echo '<div style="width: 56px; height: 40px; background: #F5F6F8; border: 1px dashed #E5E7EB; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #9299A3; font-size: 10px; font-family: monospace;">NO IMG</div>';
        }
    }

    if ($column === 'cv_categories') {
        $terms = get_the_terms($post_id, 'project_category');
        if (!empty($terms) && !is_wp_error($terms)) {
            $names = wp_list_pluck($terms, 'name');
            echo '<span style="font-size: 12px; color: #20242B;">' . esc_html(implode(', ', $names)) . '</span>';
        } else {
            echo '<span style="color: #9299A3; font-size: 12px;">Uncategorized</span>';
        }
    }

    if ($column === 'cv_coming_soon') {
        $project_status = function_exists('get_field')
            ? get_field('project_status', $post_id)
            : get_post_meta($post_id, 'project_status', true);
        $is_coming_soon = $project_status === 'COMING_SOON';
        $status         = get_post_status($post_id);

        if ($is_coming_soon) {
            echo '<span style="display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: #FFF0E9; color: #FF5108; border: 1px solid rgba(255, 81, 8, 0.2);">COMING SOON</span>';
        } elseif ($status === 'publish') {
            echo '<span style="display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: #ECFDF5; color: #16A34A; border: 1px solid #A7F3D0;">LIVE</span>';
        } else {
            echo '<span style="display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; background: #FFFBEB; color: #D97706; border: 1px solid #FDE68A;">DRAFT</span>';
        }
    }

    if ($column === 'cv_modified') {
        $m_time = get_post_modified_time('U', false, $post_id);
        echo '<span style="font-size: 12px; color: #737B87;">' . esc_html(human_time_diff($m_time, current_time('timestamp')) . ' ago') . '</span>';
    }
}, 10, 2);

// -----------------------------------------------------------------------------
// 5. ENHANCED SERVICES LIST TABLE
// -----------------------------------------------------------------------------
add_filter('manage_services_posts_columns', function ($columns) {
    $new_cols = [];
    $new_cols['cb']          = $columns['cb'];
    $new_cols['title']       = 'Service Name';
    $new_cols['cv_deliverables'] = 'Summary';
    $new_cols['cv_modified'] = 'Last Modified';
    $new_cols['date']        = $columns['date'] ?? 'Date';
    return $new_cols;
});

add_action('manage_services_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_deliverables') {
        $summary = function_exists('get_field')
            ? get_field('short_description', $post_id)
            : get_post_meta($post_id, 'short_description', true);
        if ($summary) {
            echo '<span style="font-size: 12px; color: #737B87;">' . esc_html(wp_trim_words(wp_strip_all_tags((string) $summary), 14)) . '</span>';
        } else {
            echo '<span style="color: #9299A3; font-size: 12px;">—</span>';
        }
    }
    if ($column === 'cv_modified') {
        $m_time = get_post_modified_time('U', false, $post_id);
        echo '<span style="font-size: 12px; color: #737B87;">' . esc_html(human_time_diff($m_time, current_time('timestamp')) . ' ago') . '</span>';
    }
}, 10, 2);
