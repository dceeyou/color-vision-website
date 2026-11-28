<?php
/**
 * ACF Free Local JSON & PHP Field Group Registration
 *
 * Configures the ACF Local JSON save and load paths in the theme folder.
 * Ensures zero-configuration synchronization: when ACF Free is installed,
 * all custom field groups are automatically registered and synchronized.
 */

if (!defined('ABSPATH')) {
    exit;
}

// -----------------------------------------------------------------------------
// 1. CONFIGURE ACF LOCAL JSON SAVE PATH
// -----------------------------------------------------------------------------
add_filter('acf/settings/save_json', function ($path) {
    return get_template_directory() . '/acf-json';
});

// -----------------------------------------------------------------------------
// 2. CONFIGURE ACF LOCAL JSON LOAD PATHS
// -----------------------------------------------------------------------------
add_filter('acf/settings/load_json', function ($paths) {
    unset($paths[0]); // Remove default wp-content/plugins/acf/acf-json
    $paths[] = get_template_directory() . '/acf-json';
    return $paths;
});

// -----------------------------------------------------------------------------
// 3. AUTOMATIC PHP FIELD GROUP REGISTRATION FALLBACK
// -----------------------------------------------------------------------------
// Reads the version-controlled JSON files and registers them via acf_add_local_field_group
// so fields appear immediately even before the editor clicks "Sync" in wp-admin.
add_action('acf/init', function () {
    if (!function_exists('acf_add_local_field_group')) {
        return;
    }

    $json_dir = get_template_directory() . '/acf-json';
    if (!is_dir($json_dir)) {
        return;
    }

    $files = glob($json_dir . '/*.json');
    if (!$files) {
        return;
    }

    foreach ($files as $file) {
        $data = json_decode(file_get_contents($file), true);
        if (is_array($data) && !empty($data['key'])) {
            // Register if not already loaded by ACF JSON sync
            if (!acf_is_local_field_group($data['key'])) {
                acf_add_local_field_group($data);
            }
        }
    }
});
