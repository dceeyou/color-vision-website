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

// -----------------------------------------------------------------------------
// 4. CUSTOM ACF LOCATION RULE: PAGE SLUG (`page_slug`)
// -----------------------------------------------------------------------------
// Allows ACF field groups to target pages by slug rather than brittle post IDs
// or nonexistent templates. Perfectly robust across database migrations.
add_filter('acf/location/rule_types', function ($choices) {
    if (!isset($choices['Page'])) {
        $choices['Page'] = [];
    }
    $choices['Page']['page_slug'] = 'Page Slug';
    return $choices;
});

add_filter('acf/location/rule_values/page_slug', function ($choices) {
    $pages = get_pages(['post_status' => 'publish,draft,private']);
    if ($pages) {
        foreach ($pages as $p) {
            $choices[$p->post_name] = $p->post_title . ' (' . $p->post_name . ')';
        }
    }
    return $choices;
});

add_filter('acf/location/rule_match/page_slug', function ($match, $rule, $options) {
    $post_id = !empty($options['post_id']) ? (int) $options['post_id'] : 0;
    if (!$post_id && isset($_GET['post'])) {
        $post_id = (int) $_GET['post'];
    }
    if (!$post_id && isset($GLOBALS['post']->ID)) {
        $post_id = (int) $GLOBALS['post']->ID;
    }
    if ($post_id) {
        $post = get_post($post_id);
        if ($post && $post->post_type === 'page') {
            if ($rule['operator'] === '==') {
                return ($post->post_name === $rule['value']);
            } elseif ($rule['operator'] === '!=') {
                return ($post->post_name !== $rule['value']);
            }
        }
    }
    return false;
}, 10, 3);

// Support legacy string slug in standard 'page' rule as well
add_filter('acf/location/rule_match/page', function ($match, $rule, $options) {
    if (!is_numeric($rule['value'])) {
        $post_id = !empty($options['post_id']) ? (int) $options['post_id'] : 0;
        if (!$post_id && isset($_GET['post'])) {
            $post_id = (int) $_GET['post'];
        }
        if (!$post_id && isset($GLOBALS['post']->ID)) {
            $post_id = (int) $GLOBALS['post']->ID;
        }
        if ($post_id) {
            $post = get_post($post_id);
            if ($post && $post->post_type === 'page') {
                return ($rule['operator'] === '==') ? ($post->post_name === $rule['value']) : ($post->post_name !== $rule['value']);
            }
        }
    }
    return $match;
}, 10, 3);

// -----------------------------------------------------------------------------
// 5. DYNAMIC RELATIONSHIP DROPDOWNS FOR TESTIMONIALS (SERVICE & PROJECT)
// -----------------------------------------------------------------------------
add_filter('acf/fields/post_object/query/key=field_cv_testimonial_service_cat', function ($args) {
    $args['post_status'] = 'publish';
    $args['orderby']     = ['menu_order' => 'ASC', 'title' => 'ASC'];
    return $args;
});

add_filter('acf/fields/post_object/query/key=field_cv_testimonial_project_ref', function ($args) {
    $args['post_status'] = 'publish';
    $args['orderby']     = ['date' => 'DESC', 'title' => 'ASC'];
    $args['meta_query']  = [
        'relation' => 'OR',
        [
            'key'     => 'project_status',
            'compare' => 'NOT EXISTS',
        ],
        [
            'key'     => 'project_status',
            'value'   => 'COMING_SOON',
            'compare' => '!=',
        ],
    ];
    return $args;
});

add_filter('acf/fields/post_object/result/key=field_cv_testimonial_service_cat', function ($text, $post) {
    return $post instanceof WP_Post ? $post->post_title : $text;
}, 10, 2);

add_filter('acf/fields/post_object/result/key=field_cv_testimonial_project_ref', function ($text, $post) {
    return $post instanceof WP_Post ? $post->post_title : $text;
}, 10, 2);

add_filter('acf/prepare_field/key=field_cv_testimonial_service_cat', function ($field) {
    if (!empty($field['value'])) {
        return $field;
    }
    $post_id = isset($_GET['post']) ? intval($_GET['post']) : (isset($GLOBALS['post']->ID) ? intval($GLOBALS['post']->ID) : 0);
    if ($post_id > 0) {
        $legacy = get_post_meta($post_id, 'service_category', true);
        if (is_string($legacy) && trim($legacy) !== '') {
            $field['instructions'] = trim(
                ($field['instructions'] ?? '')
                . '<br><strong>Legacy text preserved:</strong> <code>' . esc_html($legacy) . '</code> (displayed on frontend until you link a Service above).'
            );
        }
    }
    return $field;
});

add_filter('acf/prepare_field/key=field_cv_testimonial_project_ref', function ($field) {
    if (!empty($field['value'])) {
        return $field;
    }
    $post_id = isset($_GET['post']) ? intval($_GET['post']) : (isset($GLOBALS['post']->ID) ? intval($GLOBALS['post']->ID) : 0);
    if ($post_id > 0) {
        $legacy = get_post_meta($post_id, 'project_reference', true);
        if (is_string($legacy) && trim($legacy) !== '') {
            $field['instructions'] = trim(
                ($field['instructions'] ?? '')
                . '<br><strong>Legacy reference preserved:</strong> <code>' . esc_html($legacy) . '</code> (displayed on frontend until you link a Project above).'
            );
        }
    }
    return $field;
});

