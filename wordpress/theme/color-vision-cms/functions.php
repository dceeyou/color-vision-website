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
if (!defined('COLOR_VISION_FRONTEND_URL')) {
    define('COLOR_VISION_FRONTEND_URL', getenv('COLOR_VISION_FRONTEND_URL') ?: 'http://localhost:3000');
}

if (!defined('COLOR_VISION_PREVIEW_SECRET')) {
    define('COLOR_VISION_PREVIEW_SECRET', getenv('WORDPRESS_PREVIEW_SECRET') ?: 'cv_preview_secret_change_in_production');
}

if (!defined('COLOR_VISION_REVALIDATION_SECRET')) {
    define('COLOR_VISION_REVALIDATION_SECRET', getenv('REVALIDATION_SECRET') ?: 'cv_revalidate_secret_change_in_production');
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
});
