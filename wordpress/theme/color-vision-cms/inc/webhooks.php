<?php
/**
 * Native On-Demand Cache Revalidation Webhook Dispatcher
 *
 * Automatically notifies the Next.js frontend to purge cached pages and ISR tags
 * whenever posts, case studies, or settings are saved, updated, or trashed.
 * Operates without any paid third-party webhook plugins.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('save_post', function ($post_id, $post, $update) {
    // Avoid revalidation on autosaves or revisions
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }
    if (wp_is_post_revision($post_id)) {
        return;
    }
    if ($post->post_status !== 'publish' && $post->post_status !== 'trash') {
        return;
    }

    $frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';
    $secret = defined('COLOR_VISION_REVALIDATION_SECRET') ? COLOR_VISION_REVALIDATION_SECRET : 'cv_revalidate_secret_change_in_production';
    $post_type = get_post_type($post);
    $slug = $post->post_name;

    $revalidate_url = rtrim($frontend_url, '/') . '/api/revalidate';

    // Determine target path and tag
    $path = '/';
    $tag = 'general';

    if ($post_type === 'projects') {
        $path = "/work/{$slug}";
        $tag = 'project';
    } elseif ($post_type === 'faqs') {
        $path = '/';
        $tag = 'faq';
    } elseif ($post_type === 'page') {
        $path = $slug === 'home' ? '/' : "/{$slug}";
        $tag = $slug;
    }

    // Dispatch asynchronous webhook request to Next.js
    wp_remote_post($revalidate_url, [
        'timeout'   => 5,
        'blocking'  => false, // Non-blocking: will not slow down WordPress admin save
        'headers'   => [
            'Content-Type' => 'application/json',
            'x-revalidation-secret' => $secret,
        ],
        'body'      => wp_json_encode([
            'secret' => $secret,
            'path'   => $path,
            'tag'    => $tag,
        ]),
    ]);
}, 10, 3);
