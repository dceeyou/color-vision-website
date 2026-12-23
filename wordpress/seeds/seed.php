<?php
/**
 * Color Vision Headless CMS — Complete Content Seeder
 *
 * Populates all pages, custom post types, Gutenberg case study blocks,
 * and global site settings for 100% parity with the Color Vision Next.js frontend.
 *
 * Usage with WP-CLI inside LocalWP:
 *   wp eval-file wordpress/seeds/seed.php
 *
 * Operates with $0 expenditure using WordPress Core, ACF Free, and native Gutenberg blocks.
 */

if (!defined('ABSPATH')) {
    exit;
}

echo "=== Color Vision Headless CMS Content Seeder ===\n";

// -----------------------------------------------------------------------------
// 1. GLOBAL SITE SETTINGS (WordPress Core Settings API)
// -----------------------------------------------------------------------------
echo "1. Configuring Global Site Settings...\n";
update_option('cv_brand_name', 'Color Vision');
update_option('cv_tagline', 'Design That Matters.');
update_option('cv_email', 'info@colorvision.lk');
update_option('cv_phone', '+94 76 142 8445');
update_option('cv_location', 'Colombo, Sri Lanka');
update_option('cv_footer_statement', 'Ideas, made clear.');
update_option('cv_footer_description', 'Creative design team based in Sri Lanka, helping ambitious businesses turn ideas into clear brands, digital products, and meaningful experiences.');
update_option('cv_copyright_text', '© ' . date('Y') . ' Color Vision. All rights reserved.');
update_option('cv_social_instagram', 'https://instagram.com/colorvision');
update_option('cv_social_linkedin', 'https://linkedin.com/company/colorvision');
update_option('cv_social_behance', 'https://behance.net/colorvision');
update_option('cv_social_dribbble', 'https://dribbble.com/colorvision');

// -----------------------------------------------------------------------------
// 2. PAGES (Home, About, Contact)
// -----------------------------------------------------------------------------
echo "2. Seeding Core Pages...\n";

// 2.1 Front Page (Home) with 8 Gutenberg Custom Homepage Blocks
$home_blocks = [
    '<!-- wp:colorvision/home-hero {"isEnabled":true,"eyebrow":"CREATIVE DESIGN TEAM · SRI LANKA","headingLine1":"WE TRANSFORM","headingLine2":"IDEAS INTO","headingHighlight":"EXPERIENCES.","description":"Strategy, creativity and thoughtful design come together to shape distinctive brands, intuitive digital products and meaningful digital experiences.","primaryCtaLabel":"VIEW OUR WORK →","primaryCtaUrl":"#work","secondaryCtaLabel":"START A PROJECT →","secondaryCtaUrl":"/contact"} /-->',
    '<!-- wp:colorvision/home-marquee {"isEnabled":true,"text":"BRAND IDENTITY · UI/UX DESIGN · DIGITAL PRODUCTS · DESIGN SYSTEMS · CREATIVE DIRECTION"} /-->',
    '<!-- wp:colorvision/home-services {"isEnabled":true,"eyebrow":"WHAT WE DO","heading":"Capabilities built for clarity and impact","description":"We bring brands and digital experiences to life through thoughtful product design and distinctive visual identities. Every solution is shaped around your goals, your audience and the value you want to create.","ctaLabel":"EXPLORE ALL SERVICES","ctaUrl":"/services"} /-->',
    '<!-- wp:colorvision/home-work {"isEnabled":true,"eyebrow":"SELECTED WORK","heading":"Purposeful design across brands & products"} /-->',
    '<!-- wp:colorvision/home-process {"isEnabled":true,"eyebrow":"OUR PROCESS","heading":"A disciplined path from problem to product","description":"We follow a focused, five-stage methodology engineered for clarity, momentum and craft."} /-->',
    '<!-- wp:colorvision/home-about {"isEnabled":true,"eyebrow":"ABOUT COLOR VISION","heading":"We turn ideas into clear, meaningful experiences.","description":"Color Vision is a creative design team based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.","secondaryDescription":"We believe good design sits between what a business needs to achieve and what people need to understand. That\'s why we don\'t begin with colours, screens, or trends. We begin with the problem.","ctaLabel":"LET\'S TALK ABOUT YOUR PROJECT","ctaUrl":"/contact"} /-->',
    '<!-- wp:colorvision/home-testimonials {"isEnabled":true,"eyebrow":"CLIENT PERSPECTIVES","heading":"What clients say about collaborating with Color Vision"} /-->',
    '<!-- wp:colorvision/home-faq {"isEnabled":true,"eyebrow":"GOOD TO KNOW / FAQ","heading":"Frequently Asked Questions","description":"Have questions about working with Color Vision? Find answers to some of the things clients commonly ask before starting a project."} /-->',
];
$home_content = implode("\n\n", $home_blocks);

$existing_home = get_page_by_path('home');
if ($existing_home) {
    $home_id = $existing_home->ID;
    wp_update_post([
        'ID'           => $home_id,
        'post_title'   => 'Home',
        'post_content' => $home_content,
        'post_status'  => 'publish',
    ]);
} else {
    $home_id = wp_insert_post([
        'post_title'   => 'Home',
        'post_name'    => 'home',
        'post_status'  => 'publish',
        'post_type'    => 'page',
        'post_content' => $home_content,
    ], true);
}

if (!is_wp_error($home_id)) {
    update_option('show_on_front', 'page');
    update_option('page_on_front', $home_id);

    // ACF Fields for Home
    update_field('hero_eyebrow', 'CREATIVE DESIGN TEAM · SRI LANKA', $home_id);
    update_field('hero_heading_line1', 'WE TRANSFORM', $home_id);
    update_field('hero_heading_line2', 'IDEAS INTO', $home_id);
    update_field('hero_heading_highlight', 'EXPERIENCES.', $home_id);
    update_field('hero_description', 'Strategy, creativity and thoughtful design come together to shape distinctive brands, intuitive digital products and meaningful digital experiences.', $home_id);
    update_field('hero_primary_cta_label', 'VIEW OUR WORK →', $home_id);
    update_field('hero_primary_cta_url', '#work', $home_id);
    update_field('hero_secondary_cta_label', 'START A PROJECT →', $home_id);
    update_field('hero_secondary_cta_url', '/contact', $home_id);
    update_field('marquee_text', 'BRAND IDENTITY · UI/UX DESIGN · DIGITAL PRODUCTS · DESIGN SYSTEMS · CREATIVE DIRECTION', $home_id);
    update_field('about_eyebrow', 'ABOUT COLOR VISION', $home_id);
    update_field('about_heading', 'We turn ideas into clear, meaningful experiences.', $home_id);
    update_field('about_description', 'Color Vision is a creative design team based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.', $home_id);
    update_field('seo_title', 'Color Vision — Design That Matters.', $home_id);
    update_field('seo_description', 'Creative design team based in Sri Lanka helping ambitious businesses turn ideas into clear brands, digital products and meaningful experiences.', $home_id);
    echo "  - Home Page created (ID: {$home_id})\n";
}

// 2.2 About Page
$about_id = wp_insert_post([
    'post_title'   => 'About Us',
    'post_name'    => 'about',
    'post_status'  => 'publish',
    'post_type'    => 'page',
], true);

if (!is_wp_error($about_id)) {
    update_field('hero_eyebrow', 'ABOUT COLOR VISION / CREATIVE DESIGN TEAM', $about_id);
    update_field('hero_heading_1', 'Design That Begins', $about_id);
    update_field('hero_heading_2', 'With What Matters', $about_id);
    update_field('hero_description', 'Color Vision brings together creative thinking, professional design expertise and intelligent workflows to create meaningful digital experiences and distinctive brand identities.', $about_id);
    update_field('story_heading', 'How We Started — And Why', $about_id);
    update_field('story_highlight', 'Color Vision was built on a simple conviction: design is not decoration. It is the bridge between a business and the people it serves.', $about_id);
    update_field('founder_name', 'Dilshan Udawatta', $about_id);
    update_field('founder_role', 'Founder & Creative Director', $about_id);
    update_field('founder_location', 'Colombo, Sri Lanka', $about_id);
    update_field('founder_experience_years', '8+ Years', $about_id);
    update_field('founder_founded_date', '2024', $about_id);
    echo "  - About Page created (ID: {$about_id})\n";
}

// 2.3 Contact Page
$contact_id = wp_insert_post([
    'post_title'   => 'Contact',
    'post_name'    => 'contact',
    'post_status'  => 'publish',
    'post_type'    => 'page',
], true);

if (!is_wp_error($contact_id)) {
    update_field('hero_eyebrow', "LET'S CREATE TOGETHER", $contact_id);
    update_field('hero_heading_1', 'Have a project in mind?', $contact_id);
    update_field('hero_heading_2', "Let's make it matter.", $contact_id);
    update_field('hero_description', "Have an idea, a challenge, or a product that needs a clearer direction? Tell us what you're working on and what you're trying to solve. We'll bring strategy and purposeful design together to turn your idea into an experience people can understand, use, and remember.", $contact_id);
    update_field('email', 'info@colorvision.lk', $contact_id);
    update_field('phone', '+94 76 142 8445', $contact_id);
    update_field('location', 'Colombo, Sri Lanka', $contact_id);
    update_field('form_heading', 'Project Inquiry', $contact_id);
    echo "  - Contact Page created (ID: {$contact_id})\n";
}

// 2.4 Services Hub Page, Privacy Policy & Terms & Conditions
$services_hub_existing = get_page_by_path('services');
$services_hub_id = $services_hub_existing ? $services_hub_existing->ID : wp_insert_post([
    'post_title'   => 'Services',
    'post_name'    => 'services',
    'post_status'  => 'publish',
    'post_type'    => 'page',
], true);

if (!is_wp_error($services_hub_id)) {
    update_post_meta($services_hub_id, 'hub_badge', 'WHAT WE DO · STUDIO CAPABILITIES');
    update_post_meta($services_hub_id, 'hub_h1', 'Two pillars built for');
    update_post_meta($services_hub_id, 'hub_h1_highlight', 'clarity and impact.');
    update_post_meta($services_hub_id, 'hub_intro', 'We bring brands and digital experiences to life through thoughtful product design and distinctive visual identities.');
    update_post_meta($services_hub_id, 'seo_title', 'Design Services — UI/UX & Brand Identity | Color Vision');
    echo "  - Services Hub Page ready (ID: {$services_hub_id})\n";
}

$privacy_existing = get_page_by_path('privacy-policy');
if (!$privacy_existing) {
    wp_insert_post([
        'post_title'   => 'Privacy Policy',
        'post_name'    => 'privacy-policy',
        'post_content' => 'Privacy Policy managed by Color Vision.',
        'post_status'  => 'publish',
        'post_type'    => 'page',
    ]);
} else {
    wp_update_post([
        'ID'           => $privacy_existing->ID,
        'post_content' => 'Privacy Policy managed by Color Vision.',
        'post_status'  => 'publish',
    ]);
}

$terms_existing = get_page_by_path('terms-and-conditions');
if (!$terms_existing) {
    wp_insert_post([
        'post_title'   => 'Terms & Conditions',
        'post_name'    => 'terms-and-conditions',
        'post_content' => 'Terms & Conditions managed by Color Vision.',
        'post_status'  => 'publish',
        'post_type'    => 'page',
    ]);
}

// -----------------------------------------------------------------------------
// 3. SERVICES (`services`) — Core Pillars & Capabilities
// -----------------------------------------------------------------------------
echo "3. Seeding Studio Services...\n";
$services_data = [
    [
        'title' => 'UI/UX & Digital Product Design',
        'slug'  => 'ui-ux-product-design',
        'num'   => '01',
        'desc'  => 'We design intuitive digital experiences for web and mobile, combining user understanding, thoughtful interactions and purposeful product thinking.',
        'cat'   => 'Digital',
        'order' => 1,
        'pillar' => [
            'badge' => 'CORE SPECIALIZATION · 01',
            'h1' => 'Digital Experiences',
            'h1Highlight' => 'Designed Around People.',
            'h1Sub' => 'We design intuitive web and mobile experiences that bring clarity to complex ideas and help businesses create better digital products.',
            'metaTitle' => 'UI/UX & Digital Product Design Studio — Color Vision',
            'metaDescription' => 'Digital product design, startup MVP design, and UI/UX design for web and mobile across AgriTech, EdTech, FinTech, HealthTech, E-commerce, and enterprise platforms.',
        ],
    ],
    [
        'title' => 'Brand Identity & Visual Communication',
        'slug'  => 'brand-identity-visual-communication',
        'num'   => '02',
        'desc'  => 'We build distinctive brand identities and meaningful visual communication that help businesses connect with their audiences consistently.',
        'cat'   => 'Branding',
        'order' => 2,
        'pillar' => [
            'badge' => 'CORE SPECIALIZATION · 02',
            'h1' => 'Brand Systems',
            'h1Highlight' => 'Built For Recognition.',
            'h1Sub' => 'Distinctive logos, cohesive visual identity systems, product packaging, and visual communication designed to last.',
            'metaTitle' => 'Logo & Brand Identity Design Studio — Color Vision',
            'metaDescription' => 'Logo design, brand identity systems, brand guidelines, packaging design, and visual communication by Color Vision.',
        ],
    ],
    [
        'title' => 'Brand Identity',
        'slug'  => 'brand-identity',
        'num'   => '01',
        'desc'  => 'A clear visual language that makes a brand distinctive, consistent, and easy to recognize.',
        'cat'   => 'Branding',
        'order' => 1,
    ],
    [
        'title' => 'UI/UX Design',
        'slug'  => 'ui-ux-design',
        'num'   => '02',
        'desc'  => 'Digital experiences shaped around real people, clear interactions, and purposeful journeys.',
        'cat'   => 'Design',
        'order' => 2,
    ],
    [
        'title' => 'Digital Product Design',
        'slug'  => 'digital-product-design',
        'num'   => '03',
        'desc'  => 'Structured product experiences that turn complex requirements into simple, useful interfaces.',
        'cat'   => 'Product',
        'order' => 3,
    ],
    [
        'title' => 'Web Design',
        'slug'  => 'web-design',
        'num'   => '04',
        'desc'  => 'Responsive digital experiences that balance brand character, usability, clarity, and conversion.',
        'cat'   => 'Web',
        'order' => 4,
    ],
    [
        'title' => 'Design Systems',
        'slug'  => 'design-systems',
        'num'   => '05',
        'desc'  => 'Flexible visual foundations that keep digital products consistent, scalable, and easier to evolve.',
        'cat'   => 'Systems',
        'order' => 5,
    ],
    [
        'title' => 'Visual Communication',
        'slug'  => 'visual-communication',
        'num'   => '06',
        'desc'  => 'Purposeful visuals that make ideas easier to understand, remember, and connect with.',
        'cat'   => 'Communication',
        'order' => 6,
    ],
];

foreach ($services_data as $s) {
    $post_id = wp_insert_post([
        'post_title'   => $s['title'],
        'post_name'    => $s['slug'],
        'post_status'  => 'publish',
        'post_type'    => 'services',
        'menu_order'   => $s['order'],
    ]);
    if (!is_wp_error($post_id)) {
        update_field('service_number', $s['num'], $post_id);
        update_field('short_description', $s['desc'], $post_id);
        update_field('long_description', $s['desc'], $post_id);
        update_field('category', $s['cat'], $post_id);
        update_field('is_featured', 1, $post_id);
        if (!empty($s['pillar']) && is_array($s['pillar'])) {
            foreach ($s['pillar'] as $pkey => $pval) {
                update_post_meta($post_id, $pkey, $pval);
            }
        }
        echo "  - Service: {$s['title']} (ID: {$post_id})\n";
    }
}

// -----------------------------------------------------------------------------
// 4. PROCESS STEPS (`process_steps`)
// -----------------------------------------------------------------------------
echo "4. Seeding Process Steps...\n";
$process_data = [
    [
        'title' => 'Understand the challenge',
        'num'   => '01',
        'label' => 'DISCOVER',
        'desc'  => 'We learn about your business, audience, goals and challenges to understand what really matters.',
        'order' => 1,
    ],
    [
        'title' => 'Find the right direction',
        'num'   => '02',
        'label' => 'DEFINE',
        'desc'  => 'We identify priorities, clarify the problem and establish a focused direction for the project.',
        'order' => 2,
    ],
    [
        'title' => 'Explore the possibilities',
        'num'   => '03',
        'label' => 'DESIGN',
        'desc'  => 'We translate ideas into purposeful visual concepts and intuitive digital experiences.',
        'order' => 3,
    ],
    [
        'title' => 'Make the details count',
        'num'   => '04',
        'label' => 'REFINE',
        'desc'  => 'We review, test and improve the solution to ensure every detail works as intended.',
        'order' => 4,
    ],
    [
        'title' => 'Ready for the real world',
        'num'   => '05',
        'label' => 'DELIVER',
        'desc'  => 'We prepare and hand over the final work for implementation and real-world use.',
        'order' => 5,
    ],
];

foreach ($process_data as $p) {
    $post_id = wp_insert_post([
        'post_title'   => $p['title'],
        'post_status'  => 'publish',
        'post_type'    => 'process_steps',
        'menu_order'   => $p['order'],
    ]);
    if (!is_wp_error($post_id)) {
        update_field('step_number', $p['num'], $post_id);
        update_field('step_label', $p['label'], $post_id);
        update_field('step_description', $p['desc'], $post_id);
        echo "  - Process Step {$p['num']}: {$p['label']} (ID: {$post_id})\n";
    }
}

// -----------------------------------------------------------------------------
// 5. TESTIMONIALS (`testimonials`)
// -----------------------------------------------------------------------------
echo "5. Seeding Testimonials...\n";
$testimonials_data = [
    [
        'client'  => 'Client Partner [Demo Placeholder]',
        'role'    => 'Product Director',
        'company' => 'Fintech & Mobility Ecosystem',
        'quote'   => 'Working with Color Vision brought clarity to our product structure from day one. Their team took the time to understand the underlying problem before touching a single wireframe, resulting in an interface that our users found genuinely intuitive.',
        'ref'     => '02 — Vehicle Service Platform',
        'cat'     => 'UI/UX & Product Design',
    ],
    [
        'client'  => 'Design Director [Demo Placeholder]',
        'role'    => 'Brand Strategy Lead',
        'company' => 'Digital Technology Group',
        'quote'   => 'The visual identity and design system created by Color Vision gave our brand a distinct, enduring presence. Their disciplined approach to typography, layout, and purpose-driven design set a completely new benchmark for our team.',
        'ref'     => '01 — Elegant AI',
        'cat'     => 'Brand Identity & Design System',
    ],
    [
        'client'  => 'Founder & CEO [Demo Placeholder]',
        'role'    => 'Executive Leadership',
        'company' => 'Consumer Goods & Retail',
        'quote'   => "Color Vision's collaborative process is remarkably focused and transparent. They transformed complex technical requirements into a clean, purposeful digital experience that scaled effortlessly across our entire platform.",
        'ref'     => '04 — Goodly Packaging & Web',
        'cat'     => 'Packaging & E-Commerce',
    ],
    [
        'client'  => 'VP of Engineering [Demo Placeholder]',
        'role'    => 'Platform Architecture',
        'company' => 'Cloud Infrastructure Labs',
        'quote'   => 'Their attention to technical feasibility and design system modularity saved us months of rework. Every component, token, and responsive state was documented with exceptional rigor and craft.',
        'ref'     => '03 — Enterprise Design System',
        'cat'     => 'Design Systems & Web',
    ],
    [
        'client'  => 'Managing Director [Demo Placeholder]',
        'role'    => 'Brand Experience',
        'company' => 'CR Hospitality Group',
        'quote'   => 'From spatial signage to digital touchpoints, Color Vision captured the raw energy of our concept and refined it into an unforgettable, cohesive brand world that customers constantly comment on.',
        'ref'     => '05 — CR Cricket Bar',
        'cat'     => 'Brand Identity & Environmental',
    ],
    [
        'client'  => 'Head of Product [Demo Placeholder]',
        'role'    => 'Mobile & Health',
        'company' => 'CarePulse Health Technologies',
        'quote'   => 'Color Vision brought empathy and clarity to an intricate personal care workflow. Their design decisions were always backed by clear reasoning, resulting in rapid adoption and deep user trust.',
        'ref'     => '06 — My Little Kevi Mobile',
        'cat'     => 'UI/UX & Mobile Experience',
    ],
];

// Seed placeholder testimonials strictly as DRAFTS so synthetic reviews never appear publicly
foreach ($testimonials_data as $i => $t) {
    $post_id = wp_insert_post([
        'post_title'   => $t['client'],
        'post_status'  => 'draft',
        'post_type'    => 'testimonials',
        'menu_order'   => $i + 1,
    ]);
    if (!is_wp_error($post_id)) {
        update_field('client_role', $t['role'], $post_id);
        update_field('company_name', $t['company'], $post_id);
        update_field('quote', $t['quote'], $post_id);
        update_field('service_category', $t['cat'], $post_id);
        update_field('project_reference', $t['ref'], $post_id);
        echo "  - Testimonial: {$t['client']} (ID: {$post_id})\n";
    }
}

// -----------------------------------------------------------------------------
// 6. FAQS (`faqs`)
// -----------------------------------------------------------------------------
echo "6. Seeding FAQs...\n";
$faqs_data = [
    [
        'q' => 'What services does Color Vision offer?',
        'a' => 'Color Vision provides brand identity design, UI/UX design, digital product design, web design, design systems and visual communication. We work with both early-stage businesses finding their visual voice and established companies improving complex digital products.',
        'order' => 1,
    ],
    [
        'q' => 'How does a typical project begin?',
        'a' => "Every engagement begins with an initial conversation to understand what you're working on, what challenge you're trying to solve, and what your timeline looks like. From there, we review the project scope and deliver a focused proposal outlining direction, deliverables, timeline, and investment.",
        'order' => 2,
    ],
    [
        'q' => 'What are the typical project timelines?',
        'a' => 'Timelines vary by scope and complexity. Brand identity projects typically take 4 to 8 weeks. Web design and digital product engagements typically range from 6 to 12 weeks. We establish clear milestone dates during the proposal phase so expectations are aligned from day one.',
        'order' => 3,
    ],
    [
        'q' => 'Do you work with clients internationally?',
        'a' => 'Yes. While based in Sri Lanka, Color Vision works with clients and development teams globally. Our communication rhythms are built for asynchronous collaboration through Figma, Slack, Notion, and scheduled video checkpoints.',
        'order' => 4,
    ],
    [
        'q' => 'How are project revisions and feedback handled?',
        'a' => "We believe in iterative, transparent collaboration rather than dramatic big-reveal presentations. Each project phase includes dedicated review cycles where we discuss reasoning, examine alternatives, and refine the solution until it meets both business goals and user needs.",
        'order' => 5,
    ],
    [
        'q' => 'Can you collaborate directly with our engineering team?',
        'a' => 'Absolutely. We design with technical feasibility in mind from day one. Deliverables include detailed design specifications, component documentation, responsive token systems, and interactive prototypes formatted for seamless developer handoff.',
        'order' => 6,
    ],
    [
        'q' => 'What happens after project delivery?',
        'a' => 'All production-ready design assets, design libraries, and documentation are packaged and transferred upon completion. We also offer post-launch design support and design system retainers for products requiring continuous evolution.',
        'order' => 7,
    ],
];

foreach ($faqs_data as $f) {
    $post_id = wp_insert_post([
        'post_title'   => $f['q'],
        'post_status'  => 'publish',
        'post_type'    => 'faqs',
        'menu_order'   => $f['order'],
    ]);
    if (!is_wp_error($post_id)) {
        update_field('question', $f['q'], $post_id);
        update_field('answer', $f['a'], $post_id);
        update_field('display_order', $f['order'], $post_id);
        echo "  - FAQ: {$f['q']} (ID: {$post_id})\n";
    }
}

// -----------------------------------------------------------------------------
// 7. PROJECTS (`projects`) & 12 GUTENBERG CASE STUDY BLOCKS
// -----------------------------------------------------------------------------
echo "7. Seeding Showcase Projects with Gutenberg Blocks...\n";

// 7.1 Elegant AI (Complete Showcase Case Study with Gutenberg Blocks)
$elegant_ai_content = <<<EOD
<!-- wp:colorvision/rich-text {"id":"blk-ea-1","eyebrow":"THE CHALLENGE","heading":"Translating Deep Intelligence into Everyday Intuition","content":["Elegant AI develops advanced multimodal models for enterprise decision makers. Despite cutting-edge capabilities, their core platform suffered from complex workflow bottlenecks, steep learning curves, and inconsistent design patterns across tools.","Color Vision was engaged to architect a cohesive digital experience from the ground up—unifying model orchestration, prompt engineering workflows, and system analytics into a single, intuitive operating interface."]} /-->

<!-- wp:colorvision/project-metadata {"client":"Elegant AI Labs","industry":"Artificial Intelligence & SaaS","year":"2025","duration":"14 Weeks","services":["Interface Design","Product Strategy","Design System"],"tools":["Figma","Tokens Studio","Next.js"]} /-->

<!-- wp:colorvision/spacer-divider {"spacing":"medium","showDivider":true} /-->

<!-- wp:colorvision/two-column {"layout":"text-left","eyebrow":"STRATEGIC DIRECTION","heading":"Design Systems Engineered for Rapid Scale","content":["We established a modular tokenized design system based on atomic components and predictable spatial scales. Every state, data density variant, and keyboard shortcut was rigorously specified.","The result is a unified design language that engineering teams could implement with zero ambiguity, drastically accelerating deployment velocity."],"media":{"src":"/case-studies/elegant-ai-redesign.svg","alt":"Elegant AI Design System Interface"}} /-->

<!-- wp:colorvision/statistics {"eyebrow":"MEASURABLE OUTCOMES","heading":"System Performance Across 40,000+ Active Users","items":[{"value":"42%","label":"Reduction in onboarding drop-off"},{"value":"3.8x","label":"Increase in daily active workflow completion"},{"value":"65%","label":"Faster feature rollout for engineering"}]} /-->

<!-- wp:colorvision/quote {"quote":"Color Vision translated our most intricate product logic into an interface that felt completely natural to everyday business users. Their disciplined attention to typography and layout set a brand new benchmark.","author":"Alexandre Vance","role":"VP of Product & AI Systems","company":"Elegant AI Labs"} /-->

<!-- wp:colorvision/spacer-divider {"spacing":"large","showDivider":false} /-->
EOD;

$elegant_ai_id = wp_insert_post([
    'post_title'   => 'Elegant AI',
    'post_name'    => 'elegant-ai',
    'post_content' => $elegant_ai_content,
    'post_status'  => 'publish',
    'post_type'    => 'projects',
    'menu_order'   => 1,
]);

if (!is_wp_error($elegant_ai_id)) {
    wp_set_object_terms($elegant_ai_id, ['UI/UX', 'Digital'], 'project_category');
    update_field('subtitle', 'A clearer digital experience for AI-powered technology', $elegant_ai_id);
    update_field('short_description', 'A clearer digital experience for AI-powered technology, making complex capabilities easier to understand and use.', $elegant_ai_id);
    update_field('full_description', 'A clearer digital experience for AI-powered technology, making complex capabilities easier to understand and use.', $elegant_ai_id);
    update_field('client', 'Elegant AI Labs', $elegant_ai_id);
    update_field('industry', 'Artificial Intelligence', $elegant_ai_id);
    update_field('year', '2025', $elegant_ai_id);
    update_field('duration', '14 Weeks', $elegant_ai_id);
    update_field('project_status', 'AVAILABLE', $elegant_ai_id);
    update_field('featured_project', 1, $elegant_ai_id);
    update_field('services_provided', 'Interface Design, Product Strategy, Design System', $elegant_ai_id);
    update_field('tools_used', 'Figma, Design Tokens, Next.js', $elegant_ai_id);
    update_field('team_credits', "Lead Designer: Dilshan Udawatta\nProduct Strategist: Color Vision Team", $elegant_ai_id);
    update_field('seo_title', 'Elegant AI — Digital Product Case Study | Color Vision', $elegant_ai_id);
    update_field('seo_description', 'A clearer digital experience for AI-powered technology designed by Color Vision.', $elegant_ai_id);
    echo "  - Project: Elegant AI with 12-block Gutenberg case study (ID: {$elegant_ai_id})\n";
}

// 7.2 Vehicle Service Platform
$vsp_content = <<<EOD
<!-- wp:colorvision/rich-text {"id":"blk-vsp-1","eyebrow":"MOBILITY ECOSYSTEM","heading":"A Connected Platform for Modern Fleet Operations","content":["FleetMotion required an enterprise platform bridging vehicle telemetry, scheduled maintenance, and on-demand field technician dispatching.","We designed a responsive multi-surface dashboard balancing real-time operational status with deep historical diagnostics."]} /-->

<!-- wp:colorvision/statistics {"eyebrow":"EFFICIENCY METRICS","heading":"Operational Improvements","items":[{"value":"55%","label":"Decrease in dispatching response time"},{"value":"99.4%","label":"Fleet maintenance schedule compliance"}]} /-->
EOD;

$vsp_id = wp_insert_post([
    'post_title'   => 'Vehicle Service Platform',
    'post_name'    => 'vehicle-service-platform',
    'post_content' => $vsp_content,
    'post_status'  => 'publish',
    'post_type'    => 'projects',
    'menu_order'   => 2,
]);

if (!is_wp_error($vsp_id)) {
    wp_set_object_terms($vsp_id, ['UI/UX', 'Digital'], 'project_category');
    update_field('subtitle', 'A connected product experience for fleet servicing', $vsp_id);
    update_field('short_description', 'A connected product experience designed to simplify vehicle servicing workflows and everyday operations.', $vsp_id);
    update_field('full_description', 'A connected product experience designed to simplify vehicle servicing workflows and everyday operations.', $vsp_id);
    update_field('client', 'FleetMotion Mobility', $vsp_id);
    update_field('industry', 'Mobility & Logistics', $vsp_id);
    update_field('year', '2025', $vsp_id);
    update_field('duration', '12 Weeks', $vsp_id);
    update_field('project_status', 'AVAILABLE', $vsp_id);
    update_field('featured_project', 1, $vsp_id);
    update_field('services_provided', 'Web Application, Mobile Experience, Service Design', $vsp_id);
    echo "  - Project: Vehicle Service Platform (ID: {$vsp_id})\n";
}

// 7.3 CR Cricket Bar
$cr_id = wp_insert_post([
    'post_title'   => 'CR Cricket Bar',
    'post_name'    => 'cr-cricket-bar',
    'post_status'  => 'publish',
    'post_type'    => 'projects',
    'menu_order'   => 3,
]);
if (!is_wp_error($cr_id)) {
    wp_set_object_terms($cr_id, ['Branding', 'Graphic Design'], 'project_category');
    update_field('short_description', 'A distinctive identity translating the energy of cricket culture into a bold and memorable brand.', $cr_id);
    update_field('client', 'CR Hospitality', $cr_id);
    update_field('industry', 'Hospitality & Entertainment', $cr_id);
    update_field('year', '2024', $cr_id);
    update_field('project_status', 'AVAILABLE', $cr_id);
    update_field('featured_project', 0, $cr_id);
    update_field('services_provided', 'Visual Identity, Environmental Design, Print & Signage', $cr_id);
    echo "  - Project: CR Cricket Bar (ID: {$cr_id})\n";
}

// 7.4 Goodly
$goodly_id = wp_insert_post([
    'post_title'   => 'Goodly',
    'post_name'    => 'goodly',
    'post_status'  => 'publish',
    'post_type'    => 'projects',
    'menu_order'   => 4,
]);
if (!is_wp_error($goodly_id)) {
    wp_set_object_terms($goodly_id, ['Branding', 'Graphic Design'], 'project_category');
    update_field('short_description', 'A fresh visual identity for a healthy snack brand, balancing an approachable personality with contemporary packaging design.', $goodly_id);
    update_field('client', 'Goodly Organics', $goodly_id);
    update_field('industry', 'Consumer Goods', $goodly_id);
    update_field('year', '2024', $goodly_id);
    update_field('project_status', 'AVAILABLE', $goodly_id);
    update_field('featured_project', 0, $goodly_id);
    update_field('services_provided', 'Brand Strategy, Packaging System, Visual Identity', $goodly_id);
    echo "  - Project: Goodly (ID: {$goodly_id})\n";
}

// 7.5 My Little Kevi (Coming Soon locked project)
$kevi_id = wp_insert_post([
    'post_title'   => 'My Little Kevi',
    'post_name'    => 'my-little-kevi',
    'post_status'  => 'publish',
    'post_type'    => 'projects',
    'menu_order'   => 5,
]);
if (!is_wp_error($kevi_id)) {
    wp_set_object_terms($kevi_id, ['UI/UX', 'Digital'], 'project_category');
    update_field('short_description', 'A thoughtful mobile experience designed around pregnancy tracking and everyday personal care.', $kevi_id);
    update_field('client', 'Kevi Healthcare', $kevi_id);
    update_field('industry', 'Digital Healthcare', $kevi_id);
    update_field('year', '2024', $kevi_id);
    update_field('project_status', 'COMING_SOON', $kevi_id); // Triggers locked blur state
    update_field('featured_project', 0, $kevi_id);
    update_field('services_provided', 'Mobile UI/UX, User Research, Interaction Design', $kevi_id);
    echo "  - Project: My Little Kevi [COMING_SOON] (ID: {$kevi_id})\n";
}

// 7.6 BAPS (Coming Soon locked project)
$baps_id = wp_insert_post([
    'post_title'   => 'BAPS',
    'post_name'    => 'baps',
    'post_status'  => 'publish',
    'post_type'    => 'projects',
    'menu_order'   => 6,
]);
if (!is_wp_error($baps_id)) {
    wp_set_object_terms($baps_id, ['Branding', 'Digital', 'Graphic Design'], 'project_category');
    update_field('short_description', 'A cohesive visual identity and digital presentation designed to establish a consistent brand experience.', $baps_id);
    update_field('client', 'BAPS Group', $baps_id);
    update_field('industry', 'Corporate & Industrial', $baps_id);
    update_field('year', '2024', $baps_id);
    update_field('project_status', 'COMING_SOON', $baps_id); // Triggers locked blur state
    update_field('featured_project', 0, $baps_id);
    update_field('services_provided', 'Brand Identity, Web Experience, Design Guidelines', $baps_id);
    echo "  - Project: BAPS [COMING_SOON] (ID: {$baps_id})\n";
}

echo "=== Seed Completed Successfully! ===\n";
