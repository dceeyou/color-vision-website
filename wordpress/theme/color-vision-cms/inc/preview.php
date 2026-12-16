<?php
/**
 * Headless Draft Preview Redirection
 *
 * Rewrites WordPress post and page preview links to open the Next.js preview endpoint:
 * /api/draft?secret=...&slug=...&type=...
 */

if (!defined('ABSPATH')) {
    exit;
}

add_filter('preview_post_link', function ($preview_link, $post) {
    if (!$post) {
        return $preview_link;
    }

    $frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';
    $secret = defined('COLOR_VISION_PREVIEW_SECRET') ? COLOR_VISION_PREVIEW_SECRET : '';
    if ($secret === '') {
        return $preview_link;
    }
    $post_type = get_post_type($post);
    $slug = $post->post_name ?: sanitize_title($post->post_title);

    // Map post type to route parameter
    $type = 'page';
    if ($post_type === 'projects') {
        $type = 'work';
    } elseif ($post_type === 'services') {
        $type = 'services';
    }

    return add_query_arg([
        'secret' => $secret,
        'slug'   => $slug,
        'type'   => $type,
    ], rtrim($frontend_url, '/') . '/api/draft');
}, 10, 2);
