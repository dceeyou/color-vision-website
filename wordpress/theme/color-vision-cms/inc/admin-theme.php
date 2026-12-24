<?php
/**
 * Color Vision Headless CMS — Admin Experience & Light Theme Engine
 *
 * Implements a unified light design system, clear navigation hierarchy
 * (Content, Website Settings, Media, System), interactive studio dashboard,
 * filterable/sortable list tables, and WCAG 2.2 AA accessible admin controls.
 *
 * Strictly preserves all existing data, ACF field names, permissions, and endpoints.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. ENQUEUE ADMIN LIGHT THEME STYLESHEET & MEDIA SUPPORT
// -----------------------------------------------------------------------------
add_action('admin_enqueue_scripts', function ($hook_suffix) {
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

    if ($hook_suffix === 'toplevel_page_color-vision-settings') {
        wp_enqueue_media();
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
});

// Show clear guidance banner on block-driven canonical pages so editors know
// Gutenberg blocks above are the live source of truth for page sections.
add_action('edit_form_after_title', function ($post) {
    if (!$post || $post->post_type !== 'page') {
        return;
    }
    $block_driven_slugs = ['home', 'about', 'contact', 'services'];
    if (!in_array($post->post_name, $block_driven_slugs, true)) {
        return;
    }
    echo '<div class="cv-notice-info" role="note">'
        . '<strong>Section Block Editing Guide:</strong> '
        . 'Edit section headlines, descriptions, and layout toggles directly inside the <strong>Page Blocks</strong> above. '
        . 'Fallback custom fields below are kept synchronized on Save.'
        . '</div>';
});

// -----------------------------------------------------------------------------
// 2. ADMIN NAVIGATION & LOGICAL MENU HIERARCHY
// -----------------------------------------------------------------------------
add_filter('custom_menu_order', '__return_true');
add_filter('menu_order', function ($menu_order) {
    $preferred = [
        'index.php',                         // Dashboard
        'separator-content',                 // CONTENT
        'edit.php?post_type=page',           // Pages
        'edit.php?post_type=services',       // Services
        'edit.php?post_type=process_steps',  // Process Steps
        'edit.php?post_type=testimonials',   // Testimonials
        'edit.php?post_type=faqs',           // FAQs
        'edit.php?post_type=projects',       // Projects
        'separator-settings',                // WEBSITE SETTINGS
        'color-vision-settings',             // Global Site Settings
        'separator-media',                   // MEDIA
        'upload.php',                        // Media Library
        'separator-system',                  // SYSTEM
        'users.php',                         // Users
        'tools.php',                         // Tools
        'options-general.php',               // Settings
        'themes.php',                        // Appearance
        'plugins.php',                       // Plugins
    ];

    // Preserve any plugin / third-party menus (e.g., ACF, WPGraphQL) after SYSTEM
    $remaining = array_values(array_diff((array) $menu_order, $preferred));
    return array_merge($preferred, $remaining);
});

add_action('admin_menu', function () {
    global $menu;

    if (wp_doing_ajax()) {
        return;
    }

    // Remove unused blog/comment items
    remove_menu_page('edit.php');
    remove_menu_page('edit-comments.php');

    // Insert non-colliding group separators
    $separators = [
        'separator-content'  => [19, 'separator-content'],
        'separator-settings' => [29, 'separator-settings'],
        'separator-media'    => [34, 'separator-media'],
        'separator-system'   => [59, 'separator-system'],
    ];

    foreach ($separators as $slug => [$pos, $class]) {
        $key = (string) $pos;
        while (isset($menu[$key])) {
            $pos++;
            $key = (string) $pos;
        }
        $menu[$key] = ['', 'read', $slug, '', 'wp-menu-separator ' . $class];
    }

    // Direct canonical page shortcuts under Pages
    $canonical_shortcuts = [
        'home'                 => ['Edit Home Page', '— Home Page'],
        'about'                => ['Edit About Us', '— About Page'],
        'services'             => ['Edit Services Overview', '— Services Hub'],
        'contact'              => ['Edit Contact', '— Contact Page'],
        'privacy-policy'       => ['Edit Privacy Policy', '— Privacy Policy'],
        'terms-and-conditions' => ['Edit Terms & Conditions', '— Terms & Conditions'],
    ];

    foreach ($canonical_shortcuts as $slug => [$page_title, $menu_label]) {
        $page = get_page_by_path($slug);
        if ($page) {
            add_submenu_page(
                'edit.php?post_type=page',
                $page_title,
                $menu_label,
                'edit_pages',
                'post.php?post=' . $page->ID . '&action=edit'
            );
        }
    }
}, 999);

// Label canonical headless routes clearly inside the Pages list screen
add_filter('display_post_states', function ($post_states, $post) {
    if (!$post || $post->post_type !== 'page') {
        return $post_states;
    }
    $route_labels = [
        'home'                 => 'Homepage Route (/)',
        'about'                => 'About Route (/about)',
        'services'             => 'Services Hub (/services)',
        'contact'              => 'Contact Route (/contact)',
        'privacy-policy'       => 'Legal (/privacy-policy)',
        'terms-and-conditions' => 'Legal (/terms-and-conditions)',
    ];
    if (isset($route_labels[$post->post_name])) {
        $post_states['cv_canonical_route'] = $route_labels[$post->post_name];
    }
    return $post_states;
}, 10, 2);

// -----------------------------------------------------------------------------
// 3. COLOR VISION STUDIO CMS DASHBOARD
// -----------------------------------------------------------------------------
add_action('wp_dashboard_setup', function () {
    remove_meta_box('dashboard_quick_press', 'dashboard', 'side');
    remove_meta_box('dashboard_recent_drafts', 'dashboard', 'side');
    remove_meta_box('dashboard_primary', 'dashboard', 'side');
    remove_meta_box('dashboard_activity', 'dashboard', 'normal');
    remove_meta_box('dashboard_right_now', 'dashboard', 'normal');
    remove_meta_box('dashboard_site_health', 'dashboard', 'normal');

    wp_add_dashboard_widget(
        'color_vision_studio_overview',
        'Color Vision — Studio Content Management Overview',
        'color_vision_render_studio_dashboard_widget'
    );
});

function color_vision_render_studio_dashboard_widget() {
    $counts_projects     = wp_count_posts('projects');
    $counts_services     = wp_count_posts('services');
    $counts_pages        = wp_count_posts('page');
    $counts_testimonials = wp_count_posts('testimonials');
    $counts_faqs         = wp_count_posts('faqs');
    $counts_process      = wp_count_posts('process_steps');

    $home_page     = get_page_by_path('home');
    $about_page    = get_page_by_path('about');
    $services_page = get_page_by_path('services');
    $contact_page  = get_page_by_path('contact');

    $recent_posts = get_posts([
        'post_type'      => ['page', 'services', 'process_steps', 'testimonials', 'faqs', 'projects'],
        'posts_per_page' => 8,
        'post_status'    => 'any',
        'orderby'        => 'modified',
        'order'          => 'DESC',
    ]);

    $brand_name   = get_option('cv_brand_name', 'Color Vision');
    $email        = get_option('cv_email', 'info@colorvision.lk');
    $phone        = get_option('cv_phone', '+94 76 142 8445');
    $frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';
    $can_settings = current_user_can('manage_options');
    ?>
    <div class="cv-dashboard-container">
        <!-- Studio Brand Header -->
        <div class="cv-dashboard-header">
            <div>
                <span class="cv-dashboard-eyebrow">HEADLESS CMS ADMINISTRATION</span>
                <h2 class="cv-dashboard-title"><?php echo esc_html($brand_name); ?> Studio CMS</h2>
                <p class="cv-dashboard-subtitle">
                    Manage website copy, services, process stages, FAQs, and global contact details.
                    Active studio contact: <strong><?php echo esc_html($email); ?></strong> &middot; <?php echo esc_html($phone); ?>
                </p>
            </div>
            <div class="cv-dashboard-actions">
                <a href="<?php echo esc_url($frontend_url); ?>" target="_blank" rel="noopener noreferrer" class="cv-btn cv-btn-secondary">
                    <span class="dashicons dashicons-external" aria-hidden="true"></span> View Live Website
                </a>
            </div>
        </div>

        <!-- Quick Access Launchpad -->
        <div class="cv-dashboard-section">
            <h3 class="cv-section-title">Quick Content Shortcuts</h3>
            <div class="cv-quick-grid">
                <?php if ($home_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $home_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-admin-home cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Edit Homepage</span>
                    <span class="cv-card-desc">Hero, sections &amp; headlines</span>
                </a>
                <?php endif; ?>

                <?php if ($about_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $about_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-id-alt cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Edit About Page</span>
                    <span class="cv-card-desc">Story, philosophy &amp; founder</span>
                </a>
                <?php endif; ?>

                <?php if ($services_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $services_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-layout cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Edit Services Hub</span>
                    <span class="cv-card-desc">Services overview intro &amp; SEO</span>
                </a>
                <?php endif; ?>

                <?php if ($contact_page): ?>
                <a href="<?php echo esc_url(admin_url('post.php?post=' . $contact_page->ID . '&action=edit')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-email-alt cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Edit Contact Page</span>
                    <span class="cv-card-desc">Form labels &amp; inquiry info</span>
                </a>
                <?php endif; ?>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=services')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-admin-tools cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Services</span>
                    <span class="cv-card-desc"><?php echo intval($counts_services->publish ?? 0); ?> published items</span>
                </a>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=process_steps')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-randomize cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Process Steps</span>
                    <span class="cv-card-desc"><?php echo intval($counts_process->publish ?? 0); ?> published stages</span>
                </a>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=testimonials')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-testimonial cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Testimonials</span>
                    <span class="cv-card-desc"><?php echo intval($counts_testimonials->publish ?? 0); ?> live &middot; <?php echo intval($counts_testimonials->draft ?? 0); ?> drafts</span>
                </a>

                <a href="<?php echo esc_url(admin_url('edit.php?post_type=faqs')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-editor-help cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">FAQs</span>
                    <span class="cv-card-desc"><?php echo intval($counts_faqs->publish ?? 0); ?> answered questions</span>
                </a>

                <?php if ($can_settings): ?>
                <a href="<?php echo esc_url(admin_url('admin.php?page=color-vision-settings')); ?>" class="cv-quick-card">
                    <span class="dashicons dashicons-admin-generic cv-card-icon" aria-hidden="true"></span>
                    <span class="cv-card-title">Global Site Settings</span>
                    <span class="cv-card-desc">Brand, contact, socials &amp; footer</span>
                </a>
                <?php endif; ?>
            </div>
        </div>

        <!-- Live Content Statistics (Clickable Links) -->
        <div class="cv-dashboard-section">
            <h3 class="cv-section-title">Content Status Summary</h3>
            <div class="cv-stats-grid">
                <a href="<?php echo esc_url(admin_url('edit.php?post_type=page')); ?>" class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_pages->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Pages</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_pages->draft ?? 0); ?> drafts</span>
                </a>
                <a href="<?php echo esc_url(admin_url('edit.php?post_type=services')); ?>" class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_services->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Services</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_services->draft ?? 0); ?> drafts</span>
                </a>
                <a href="<?php echo esc_url(admin_url('edit.php?post_type=process_steps')); ?>" class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_process->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Process Steps</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_process->draft ?? 0); ?> drafts</span>
                </a>
                <a href="<?php echo esc_url(admin_url('edit.php?post_type=testimonials')); ?>" class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_testimonials->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Testimonials</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_testimonials->draft ?? 0); ?> hidden drafts</span>
                </a>
                <a href="<?php echo esc_url(admin_url('edit.php?post_type=faqs')); ?>" class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_faqs->publish ?? 0); ?></span>
                    <span class="cv-stat-label">FAQs</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_faqs->draft ?? 0); ?> drafts</span>
                </a>
                <a href="<?php echo esc_url(admin_url('edit.php?post_type=projects')); ?>" class="cv-stat-box">
                    <span class="cv-stat-number"><?php echo intval($counts_projects->publish ?? 0); ?></span>
                    <span class="cv-stat-label">Projects</span>
                    <span class="cv-stat-sub"><?php echo intval($counts_projects->draft ?? 0); ?> drafts</span>
                </a>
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
                            <th class="cv-col-right">Action</th>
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
                                $status_label  = $p->post_status === 'publish' ? 'Published' : ucfirst($p->post_status);
                                ?>
                                <tr>
                                    <td>
                                        <a href="<?php echo esc_url(get_edit_post_link($p->ID)); ?>" class="cv-item-link">
                                            <strong><?php echo esc_html($p->post_title ?: 'Untitled (' . $p->ID . ')'); ?></strong>
                                        </a>
                                    </td>
                                    <td><span class="cv-type-pill"><?php echo esc_html($type_label); ?></span></td>
                                    <td><span class="cv-status-pill <?php echo esc_attr($status_badge); ?>"><?php echo esc_html($status_label); ?></span></td>
                                    <td class="cv-text-muted"><?php echo esc_html($time_diff); ?></td>
                                    <td class="cv-col-right">
                                        <a href="<?php echo esc_url(get_edit_post_link($p->ID)); ?>" class="cv-table-btn">Edit</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php else: ?>
                            <tr>
                                <td colspan="5" class="cv-table-empty">No recent content records found.</td>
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
// 4. ENHANCED CPT LIST TABLES, FILTERS & SORTING
// -----------------------------------------------------------------------------

// 4.1 Projects list table
add_filter('manage_projects_posts_columns', function ($columns) {
    return [
        'cb'             => $columns['cb'],
        'cv_thumb'       => 'Thumbnail',
        'title'          => 'Project Title',
        'cv_categories'  => 'Categories',
        'cv_coming_soon' => 'Display Status',
        'cv_modified'    => 'Last Modified',
        'date'           => $columns['date'] ?? 'Published Date',
    ];
});

add_action('manage_projects_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_thumb') {
        if (has_post_thumbnail($post_id)) {
            echo get_the_post_thumbnail($post_id, [56, 40], ['class' => 'cv-list-thumb']);
        } else {
            echo '<span class="cv-list-noimg">NO IMG</span>';
        }
    }

    if ($column === 'cv_categories') {
        $terms = get_the_terms($post_id, 'project_category');
        if (!empty($terms) && !is_wp_error($terms)) {
            echo '<span class="cv-text-primary">' . esc_html(implode(', ', wp_list_pluck($terms, 'name'))) . '</span>';
        } else {
            echo '<span class="cv-text-muted">Uncategorized</span>';
        }
    }

    if ($column === 'cv_coming_soon') {
        $project_status = function_exists('get_field')
            ? get_field('project_status', $post_id)
            : get_post_meta($post_id, 'project_status', true);
        if (is_array($project_status)) {
            $project_status = reset($project_status);
        }
        $is_coming_soon = $project_status === 'COMING_SOON';
        $status         = get_post_status($post_id);

        if ($is_coming_soon) {
            echo '<span class="cv-status-pill cv-badge-soon">COMING SOON</span>';
        } elseif ($status === 'publish') {
            echo '<span class="cv-status-pill cv-badge-published">Published</span>';
        } else {
            echo '<span class="cv-status-pill cv-badge-draft">' . esc_html(ucfirst($status)) . '</span>';
        }
    }

    if ($column === 'cv_modified') {
        $m_time = get_post_modified_time('U', false, $post_id);
        echo '<span class="cv-text-muted">' . esc_html(human_time_diff($m_time, current_time('timestamp')) . ' ago') . '</span>';
    }
}, 10, 2);

add_filter('manage_edit-projects_sortable_columns', function ($cols) {
    $cols['cv_modified'] = 'modified';
    return $cols;
});

add_action('restrict_manage_posts', function ($post_type) {
    if ($post_type === 'projects') {
        $selected_cat = isset($_GET['project_category']) ? sanitize_text_field(wp_unslash($_GET['project_category'])) : '';
        wp_dropdown_categories([
            'show_option_all' => 'All Categories',
            'taxonomy'        => 'project_category',
            'name'            => 'project_category',
            'value_field'     => 'slug',
            'selected'        => $selected_cat,
            'hide_empty'      => false,
        ]);

        $selected_status = isset($_GET['cv_project_visibility']) ? sanitize_text_field(wp_unslash($_GET['cv_project_visibility'])) : '';
        echo '<select name="cv_project_visibility">';
        echo '<option value="">All Visibility States</option>';
        echo '<option value="AVAILABLE"' . selected($selected_status, 'AVAILABLE', false) . '>Live Case Study</option>';
        echo '<option value="COMING_SOON"' . selected($selected_status, 'COMING_SOON', false) . '>Coming Soon (Locked)</option>';
        echo '</select>';
    }
});

add_action('pre_get_posts', function ($query) {
    if (!is_admin() || !$query->is_main_query()) {
        return;
    }
    if ($query->get('post_type') === 'projects' && !empty($_GET['cv_project_visibility'])) {
        $vis = sanitize_text_field(wp_unslash($_GET['cv_project_visibility']));
        if (in_array($vis, ['AVAILABLE', 'COMING_SOON'], true)) {
            $query->set('meta_query', [
                ['key' => 'project_status', 'value' => $vis, 'compare' => 'LIKE'],
            ]);
        }
    }
});

// 4.2 Services list table
add_filter('manage_services_posts_columns', function ($columns) {
    return [
        'cb'          => $columns['cb'],
        'cv_number'   => '#',
        'title'       => 'Service Name',
        'cv_category' => 'Category',
        'cv_summary'  => 'Summary',
        'cv_order'    => 'Order',
        'cv_modified' => 'Last Modified',
    ];
});

add_action('manage_services_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_number') {
        $num = function_exists('get_field') ? get_field('service_number', $post_id) : get_post_meta($post_id, 'service_number', true);
        echo '<span class="cv-type-pill">' . esc_html($num ?: '—') . '</span>';
    }
    if ($column === 'cv_category') {
        $cat = function_exists('get_field') ? get_field('category', $post_id) : get_post_meta($post_id, 'category', true);
        if (is_array($cat)) {
            $cat = reset($cat);
        }
        echo '<span class="cv-text-primary">' . esc_html($cat ?: '—') . '</span>';
    }
    if ($column === 'cv_summary') {
        $summary = function_exists('get_field') ? get_field('short_description', $post_id) : get_post_meta($post_id, 'short_description', true);
        echo '<span class="cv-text-muted">' . ($summary ? esc_html(wp_trim_words(wp_strip_all_tags((string) $summary), 14)) : '—') . '</span>';
    }
    if ($column === 'cv_order') {
        echo intval(get_post_field('menu_order', $post_id));
    }
    if ($column === 'cv_modified') {
        $m_time = get_post_modified_time('U', false, $post_id);
        echo '<span class="cv-text-muted">' . esc_html(human_time_diff($m_time, current_time('timestamp')) . ' ago') . '</span>';
    }
}, 10, 2);

add_filter('manage_edit-services_sortable_columns', function ($cols) {
    $cols['cv_order']    = 'menu_order';
    $cols['cv_modified'] = 'modified';
    return $cols;
});

// 4.3 Process Steps list table
add_filter('manage_process_steps_posts_columns', function ($columns) {
    return [
        'cb'            => $columns['cb'],
        'cv_step_num'   => 'Step #',
        'cv_step_label' => 'Stage Label',
        'title'         => 'Stage Title',
        'cv_step_desc'  => 'Description',
        'cv_order'      => 'Order',
    ];
});

add_action('manage_process_steps_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_step_num') {
        $num = function_exists('get_field') ? get_field('step_number', $post_id) : get_post_meta($post_id, 'step_number', true);
        echo '<span class="cv-type-pill">' . esc_html($num ?: '—') . '</span>';
    }
    if ($column === 'cv_step_label') {
        $label = function_exists('get_field') ? get_field('step_label', $post_id) : get_post_meta($post_id, 'step_label', true);
        echo '<span class="cv-status-pill cv-badge-soon">' . esc_html($label ?: '—') . '</span>';
    }
    if ($column === 'cv_step_desc') {
        $desc = function_exists('get_field') ? get_field('step_description', $post_id) : get_post_meta($post_id, 'step_description', true);
        echo '<span class="cv-text-muted">' . ($desc ? esc_html(wp_trim_words(wp_strip_all_tags((string) $desc), 14)) : '—') . '</span>';
    }
    if ($column === 'cv_order') {
        echo intval(get_post_field('menu_order', $post_id));
    }
}, 10, 2);

// 4.4 Testimonials list table
add_filter('manage_testimonials_posts_columns', function ($columns) {
    return [
        'cb'              => $columns['cb'],
        'title'           => 'Client Name',
        'cv_role_company' => 'Role & Company',
        'cv_service'      => 'Service Category',
        'cv_project_ref'  => 'Related Project',
        'cv_quote'        => 'Quote Excerpt',
        'cv_status'       => 'Visibility',
        'cv_order'        => 'Order',
    ];
});

add_action('manage_testimonials_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_role_company') {
        $role = function_exists('get_field') ? get_field('client_role', $post_id) : get_post_meta($post_id, 'client_role', true);
        $comp = function_exists('get_field') ? get_field('company_name', $post_id) : get_post_meta($post_id, 'company_name', true);
        echo '<span class="cv-text-primary">' . esc_html(implode(' · ', array_filter([$role, $comp])) ?: '—') . '</span>';
    }
    if ($column === 'cv_service') {
        $rel_id = intval(get_post_meta($post_id, 'related_service', true));
        if ($rel_id > 0 && get_post_status($rel_id)) {
            echo '<span class="cv-type-pill">' . esc_html(get_the_title($rel_id)) . '</span>';
        } else {
            $legacy = get_post_meta($post_id, 'service_category', true);
            if (is_string($legacy) && trim($legacy) !== '') {
                echo '<span class="cv-text-muted" title="Legacy text value">' . esc_html($legacy) . ' <em>(legacy)</em></span>';
            } else {
                echo '<span class="cv-text-muted">—</span>';
            }
        }
    }
    if ($column === 'cv_project_ref') {
        $rel_id = intval(get_post_meta($post_id, 'related_project', true));
        if ($rel_id > 0 && get_post_status($rel_id)) {
            echo '<span class="cv-text-primary">' . esc_html(get_the_title($rel_id)) . '</span>';
        } else {
            $ref = get_post_meta($post_id, 'project_reference', true);
            echo '<span class="cv-text-muted">' . esc_html($ref ?: '—') . '</span>';
        }
    }
    if ($column === 'cv_quote') {
        $quote = function_exists('get_field') ? get_field('quote', $post_id) : get_post_meta($post_id, 'quote', true);
        echo '<span class="cv-text-muted">' . ($quote ? esc_html(wp_trim_words(wp_strip_all_tags((string) $quote), 12)) : '—') . '</span>';
    }
    if ($column === 'cv_status') {
        $status = get_post_status($post_id);
        $cls    = $status === 'publish' ? 'cv-badge-published' : 'cv-badge-draft';
        echo '<span class="cv-status-pill ' . esc_attr($cls) . '">' . esc_html($status === 'publish' ? 'Published' : 'Draft (Hidden)') . '</span>';
    }
    if ($column === 'cv_order') {
        echo intval(get_post_field('menu_order', $post_id));
    }
}, 10, 2);

// 4.5 FAQs list table
add_filter('manage_faqs_posts_columns', function ($columns) {
    return [
        'cb'        => $columns['cb'],
        'title'     => 'Question',
        'cv_answer' => 'Answer Preview',
        'cv_order'  => 'Display Order',
        'date'      => $columns['date'] ?? 'Date',
    ];
});

add_action('manage_faqs_posts_custom_column', function ($column, $post_id) {
    if ($column === 'cv_answer') {
        $ans = function_exists('get_field') ? get_field('answer', $post_id) : get_post_meta($post_id, 'answer', true);
        echo '<span class="cv-text-muted">' . ($ans ? esc_html(wp_trim_words(wp_strip_all_tags((string) $ans), 16)) : '—') . '</span>';
    }
    if ($column === 'cv_order') {
        $order = function_exists('get_field') ? get_field('display_order', $post_id) : get_post_meta($post_id, 'display_order', true);
        echo intval($order ?: get_post_field('menu_order', $post_id));
    }
}, 10, 2);

add_filter('manage_edit-faqs_sortable_columns', function ($cols) {
    $cols['cv_order'] = 'menu_order';
    return $cols;
});
