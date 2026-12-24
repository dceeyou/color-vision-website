<?php
/**
 * Native On-Demand Cache Revalidation Webhook Dispatcher
 *
 * Automatically notifies the Next.js frontend to purge cached pages and ISR tags
 * whenever posts, case studies, or settings are saved, updated, trashed, or deleted.
 * Operates with zero paid third-party webhook plugins.
 */

if (!defined('ABSPATH')) {
    exit;
}

/**
 * Dispatch revalidation event to Next.js
 *
 * @param WP_Post $post
 */
function color_vision_dispatch_revalidation($post) {
    if (!$post || !is_object($post)) {
        return;
    }

    $frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';
    $secret = defined('COLOR_VISION_REVALIDATION_SECRET') ? COLOR_VISION_REVALIDATION_SECRET : '';
    if ($secret === '') {
        return;
    }
    $post_type = get_post_type($post);
    $slug = preg_replace('/__trashed$/', '', (string) $post->post_name);

    $revalidate_url = rtrim($frontend_url, '/') . '/api/revalidate';

    $paths = ['/'];
    $tags = ['homepage'];

    if ($post_type === 'projects') {
        $paths[] = "/work/{$slug}";
        $paths[] = '/services';
        $paths[] = '/services/ui-ux-product-design';
        $paths[] = '/services/brand-identity-visual-communication';
        $paths[] = '/sitemap.xml';
        $tags[] = 'projects';
        $tags[] = 'project';
        $tags[] = "project-{$slug}";
        $tags[] = 'testimonials';
    } elseif ($post_type === 'services') {
        $paths[] = '/services';
        $paths[] = "/services/{$slug}";
        $paths[] = '/contact';
        $tags[] = 'services';
        $tags[] = 'service-pillar';
        $tags[] = 'testimonials';
    } elseif ($post_type === 'testimonials') {
        $tags[] = 'testimonials';
    } elseif ($post_type === 'process_steps') {
        $paths[] = '/about';
        $tags[] = 'process_steps';
    } elseif ($post_type === 'faqs') {
        $tags[] = 'faq';
    } elseif ($post_type === 'page') {
        $target_path = $slug === 'home' ? '/' : "/{$slug}";
        $paths[] = $target_path;
        if ($slug === 'services') {
            $paths[] = '/services/ui-ux-product-design';
            $paths[] = '/services/brand-identity-visual-communication';
            $tags[] = 'services-hub';
        }
        $tags[] = $slug;
    }

    // Send single consolidated revalidation webhook payload
    wp_remote_post($revalidate_url, [
        'timeout'   => 5,
        'blocking'  => false, // Non-blocking: will not slow down WordPress admin save
        'headers'   => [
            'Content-Type' => 'application/json',
            'x-revalidation-secret' => $secret,
        ],
        'body'      => wp_json_encode([
            'secret' => $secret,
            'paths'  => array_values(array_unique($paths)),
            'tags'   => array_values(array_unique($tags)),
        ]),
    ]);
}

// 1. Hook on post status transition (publish, trash, draft, update)
add_action('transition_post_status', function ($new_status, $old_status, $post) {
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }
    if (wp_is_post_revision($post->ID)) {
        return;
    }
    // Only dispatch if either old or new status was published, or post was trashed
    if ($new_status !== 'publish' && $old_status !== 'publish' && $new_status !== 'trash') {
        return;
    }
    color_vision_dispatch_revalidation($post);
}, 10, 3);

// 2. Hook on trashing a post
add_action('wp_trash_post', function ($post_id) {
    $post = get_post($post_id);
    if ($post) {
        color_vision_dispatch_revalidation($post);
    }
});

// 3. Hook before permanent post deletion
add_action('before_delete_post', function ($post_id) {
    $post = get_post($post_id);
    if ($post) {
        color_vision_dispatch_revalidation($post);
    }
});

// 4. Revalidate global site settings whenever a cv_* option updates
function color_vision_dispatch_settings_revalidation() {
    static $dispatched = false;
    if ($dispatched) {
        return;
    }

    $secret = defined('COLOR_VISION_REVALIDATION_SECRET') ? COLOR_VISION_REVALIDATION_SECRET : '';
    if ($secret === '') {
        return;
    }
    $dispatched = true;

    $frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';
    $revalidate_url = rtrim($frontend_url, '/') . '/api/revalidate';

    wp_remote_post($revalidate_url, [
        'timeout'  => 5,
        'blocking' => false,
        'headers'  => [
            'Content-Type'          => 'application/json',
            'x-revalidation-secret' => $secret,
        ],
        'body'     => wp_json_encode([
            'paths' => [
                '/',
                '/about',
                '/contact',
                '/services',
                '/services/ui-ux-product-design',
                '/services/brand-identity-visual-communication',
                '/privacy-policy',
                '/terms-and-conditions',
            ],
            'tags'  => ['settings', 'homepage', 'about', 'contact', 'services', 'projects', 'project'],
        ]),
    ]);
}

add_action('updated_option', function ($option_name) {
    if (is_string($option_name) && strpos($option_name, 'cv_') === 0 && strpos($option_name, 'backup') === false && strpos($option_name, '_version') === false && strpos($option_name, '_seeded') === false) {
        color_vision_dispatch_settings_revalidation();
    }
});
