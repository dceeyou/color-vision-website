<?php
/**
 * Headless WordPress Theme Front Controller
 * Redirects frontend visitors to the Next.js application.
 */

$frontend_url = defined('COLOR_VISION_FRONTEND_URL') ? COLOR_VISION_FRONTEND_URL : 'http://localhost:3000';

// If visiting wp-admin or wp-login, let WordPress handle it
if (is_admin() || $GLOBALS['pagenow'] === 'wp-login.php') {
    return;
}

// Redirect all frontend requests to the Next.js frontend
header("Location: " . esc_url($frontend_url), true, 302);
exit;
