<?php
/**
 * Color Vision Headless CMS Theme Functions
 *
 * Theme configuration and headless API layer for Color Vision.
 * Designed to operate 100% with free and open-source tools:
 * WordPress Core + ACF Free + WPGraphQL.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. ENVIRONMENT CONSTANTS
// -----------------------------------------------------------------------------
$cv_is_local = (function_exists('wp_get_environment_type') && wp_get_environment_type() === 'local')
    || (strpos(home_url(), '.local') !== false)
    || (strpos(home_url(), 'localhost') !== false);

if (!defined('COLOR_VISION_FRONTEND_URL')) {
    define('COLOR_VISION_FRONTEND_URL', getenv('COLOR_VISION_FRONTEND_URL') ?: 'http://localhost:3000');
}

if (!defined('COLOR_VISION_PREVIEW_SECRET')) {
    define('COLOR_VISION_PREVIEW_SECRET', getenv('WORDPRESS_PREVIEW_SECRET') ?: ($cv_is_local ? 'cv_preview_secret_change_in_production' : ''));
}

if (!defined('COLOR_VISION_REVALIDATION_SECRET')) {
    define('COLOR_VISION_REVALIDATION_SECRET', getenv('REVALIDATION_SECRET') ?: ($cv_is_local ? 'cv_revalidate_secret_change_in_production' : ''));
}

// -----------------------------------------------------------------------------
// 2. THEME SUPPORTS & HEADLESS INITIALIZATION
// -----------------------------------------------------------------------------
add_action('after_setup_theme', function () {
    // Enable featured images for posts, pages, and CPTs
    add_theme_support('post-thumbnails');

    // Title tag support for admin preview
    add_theme_support('title-tag');

    // Enable wide and full-align Gutenberg blocks
    add_theme_support('align-wide');

    // Enable responsive embeds
    add_theme_support('responsive-embeds');

    // Custom image sizes for web performance
    add_image_size('case-study-hero', 1920, 1080, false);
    add_image_size('case-study-wide', 1440, 900, false);
    add_image_size('case-study-standard', 960, 640, false);
    add_image_size('case-study-thumb', 600, 450, true);
});

// -----------------------------------------------------------------------------
// 3. LOAD MODULAR HEADLESS INCLUDES
// -----------------------------------------------------------------------------
$inc_dir = get_template_directory() . '/inc/';

require_once $inc_dir . 'cors.php';
require_once $inc_dir . 'settings.php';
require_once $inc_dir . 'preview.php';
require_once $inc_dir . 'webhooks.php';
require_once $inc_dir . 'post-types.php';
require_once $inc_dir . 'graphql.php';
require_once $inc_dir . 'acf.php';
require_once $inc_dir . 'blocks.php';
require_once $inc_dir . 'homepage-blocks.php';
require_once $inc_dir . 'about-blocks.php';
require_once $inc_dir . 'contact-blocks.php';
require_once $inc_dir . 'service-blocks.php';
require_once $inc_dir . 'admin-theme.php';

// -----------------------------------------------------------------------------
// 4. HEADLESS CLEANUP (Strip unused frontend overhead)
// -----------------------------------------------------------------------------
add_action('init', function () {
    // Remove emojis, pingbacks, and unnecessary core header bloat
    remove_action('wp_head', 'print_emoji_detection_script', 7);
    remove_action('wp_print_styles', 'print_emoji_styles');
    remove_action('admin_print_scripts', 'print_emoji_detection_script');
    remove_action('admin_print_styles', 'print_emoji_styles');
    remove_action('wp_head', 'rsd_link');
    remove_action('wp_head', 'wlwmanifest_link');
    remove_action('wp_head', 'wp_generator');
    remove_action('wp_head', 'wp_shortlink_wp_head');

    // Run one-time cleanup only when theme migration version changes (never on every request)
    $cleanup_version = '2026-12-05-1';
    if (get_option('cv_theme_cleanup_version') === $cleanup_version) {
        return;
    }

    // Clean up duplicate process step 52 if present
    $dup = get_page_by_path('ready-for-the-real-world-2', OBJECT, 'process_steps');
    if ($dup) {
        wp_delete_post($dup->ID, true);
    }

    // Clean up duplicate -2 services if present
    $dup_services = ['brand-identity-2', 'ui-ux-design-2', 'digital-product-design-2', 'web-design-2', 'design-systems-2', 'visual-communication-2'];
    foreach ($dup_services as $s_slug) {
        $p = get_page_by_path($s_slug, OBJECT, 'services');
        if ($p) {
            wp_delete_post($p->ID, true);
        }
    }

    // Clean up duplicate -2 FAQs if present
    $dup_faqs = [
        'what-happens-after-project-delivery-2',
        'can-you-collaborate-directly-with-our-engineering-team-2',
        'how-are-project-revisions-and-feedback-handled-2',
        'do-you-work-with-clients-internationally-2',
        'what-are-the-typical-project-timelines-2',
        'how-does-a-typical-project-begin-2',
        'what-services-does-color-vision-offer-2'
    ];
    foreach ($dup_faqs as $f_slug) {
        $p = get_page_by_path($f_slug, OBJECT, 'faqs');
        if ($p) {
            wp_delete_post($p->ID, true);
        }
    }

    // Clean up duplicate -2 Testimonials if present
    $dup_testimonials = [
        'head-of-product-demo-placeholder-2',
        'managing-director-demo-placeholder-2',
        'vp-of-engineering-demo-placeholder-2',
        'founder-ceo-demo-placeholder-2',
        'design-director-demo-placeholder-2',
        'client-partner-demo-placeholder-2'
    ];
    foreach ($dup_testimonials as $t_slug) {
        $p = get_page_by_path($t_slug, OBJECT, 'testimonials');
        if ($p) {
            wp_delete_post($p->ID, true);
        }
    }

    // Remove [Demo Placeholder] from testimonial post titles if present
    $testimonials = get_posts([
        'post_type' => 'testimonials',
        'posts_per_page' => -1,
        'post_status' => 'any',
    ]);
    foreach ($testimonials as $t) {
        if (strpos($t->post_title, '[Demo Placeholder]') !== false) {
            $new_title = trim(str_replace('[Demo Placeholder]', '', $t->post_title));
            wp_update_post([
                'ID' => $t->ID,
                'post_title' => $new_title,
            ]);
        }
    }

    update_option('cv_theme_cleanup_version', $cleanup_version);
});

