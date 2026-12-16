<?php
/**
 * Cross-Origin Resource Sharing (CORS) Configuration
 *
 * Allows Next.js frontend (local development on localhost:3000 and production on colorvision.lk)
 * to communicate with WordPress REST API and WPGraphQL.
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('init', function () {
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';

    $allowed_origins = [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'https://colorvision.lk',
        'https://www.colorvision.lk',
    ];

    if (in_array($origin, $allowed_origins, true)) {
        header("Access-Control-Allow-Origin: " . esc_url_raw($origin));
        header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
        header("Access-Control-Allow-Credentials: true");
        header("Access-Control-Allow-Headers: Origin, X-Requested-With, Content-Type, Accept, Authorization, X-WP-Nonce");

        // Handle CORS preflight cleanly for allowed origins only
        if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            status_header(200);
            exit;
        }
    }
});

// Prevent WordPress Core from reflecting arbitrary Origin headers on REST API responses
add_action('rest_api_init', function () {
    remove_filter('rest_pre_serve_request', 'rest_send_cors_headers');
}, 15);
