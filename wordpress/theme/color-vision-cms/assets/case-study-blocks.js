(function (wp) {
  var registerBlockType = wp.blocks.registerBlockType;
  var el = wp.element.createElement;
  var components = wp.components;
  var blockEditor = wp.blockEditor;

  var TextControl = components.TextControl;
  var TextareaControl = components.TextareaControl;
  var SelectControl = components.SelectControl;
  var ToggleControl = components.ToggleControl;
  var PanelBody = components.PanelBody;
  var InspectorControls = blockEditor.InspectorControls || wp.editor.InspectorControls;

  var cardStyle = {
    padding: '24px',
    background: '#FFFFFF',
    color: '#20242B',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08)',
    marginBottom: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  var badgeStyle = {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: '#FF5108',
    marginBottom: '10px'
  };

  // Helper for container preview
  function createCard(title, badge, children) {
    return el('div', { style: cardStyle },
      el('div', { style: badgeStyle }, badge || 'COLOR VISION CASE STUDY BLOCK'),
      el('h4', { style: { margin: '0 0 16px 0', fontSize: '16px', color: '#20242B', fontWeight: '700' } }, title),
      children
    );
  }

  // =========================================================================
  // 01. RICH TEXT BLOCK
  // =========================================================================
  registerBlockType('colorvision/rich-text', {
    title: 'CV — Rich Text',
    description: 'Section narrative with optional eyebrow, headline, paragraphs and bullet points',
    icon: 'editor-alignleft',
    category: 'color-vision-case-study',
    attributes: {
      eyebrow: { type: 'string', default: '' },
      heading: { type: 'string', default: '' },
      subheading: { type: 'string', default: '' },
      content: { type: 'string', default: '' },
      bullets: { type: 'string', default: '' },
      alignment: { type: 'string', default: 'left' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Rich Text Section', '01. RICH TEXT', [
        el(TextControl, {
          label: 'Eyebrow (Capsule Label)',
          value: a.eyebrow,
          onChange: function (v) { set({ eyebrow: v }); }
        }),
        el(TextControl, {
          label: 'Heading',
          value: a.heading,
          onChange: function (v) { set({ heading: v }); }
        }),
        el(TextControl, {
          label: 'Subheading',
          value: a.subheading,
          onChange: function (v) { set({ subheading: v }); }
        }),
        el(TextareaControl, {
          label: 'Body Paragraphs (Separate paragraphs with new line)',
          rows: 4,
          value: a.content,
          onChange: function (v) { set({ content: v }); }
        }),
        el(TextareaControl, {
          label: 'Key Takeaway Bullets (One per line)',
          rows: 3,
          value: a.bullets,
          onChange: function (v) { set({ bullets: v }); }
        }),
        el(SelectControl, {
          label: 'Alignment',
          value: a.alignment,
          options: [
            { label: 'Left Aligned', value: 'left' },
            { label: 'Centered', value: 'center' }
          ],
          onChange: function (v) { set({ alignment: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 02. SINGLE IMAGE BLOCK
  // =========================================================================
  registerBlockType('colorvision/single-image', {
    title: 'CV — Single Image',
    description: 'High-resolution image showcase with standard, wide or compact widths',
    icon: 'format-image',
    category: 'color-vision-case-study',
    attributes: {
      src: { type: 'string', default: '' },
      alt: { type: 'string', default: '' },
      caption: { type: 'string', default: '' },
      widthOption: { type: 'string', default: 'standard' },
      aspectRatio: { type: 'string', default: '16/10' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Single Image Showcase', '02. SINGLE IMAGE', [
        el(TextControl, {
          label: 'Image URL (or select from Media Library)',
          value: a.src,
          onChange: function (v) { set({ src: v }); }
        }),
        el(TextControl, {
          label: 'Alt Text Description',
          value: a.alt,
          onChange: function (v) { set({ alt: v }); }
        }),
        el(TextControl, {
          label: 'Caption Note',
          value: a.caption,
          onChange: function (v) { set({ caption: v }); }
        }),
        el(SelectControl, {
          label: 'Width Option',
          value: a.widthOption,
          options: [
            { label: 'Standard Container', value: 'standard' },
            { label: 'Wide Breakout', value: 'wide' },
            { label: 'Compact / Inset', value: 'compact' }
          ],
          onChange: function (v) { set({ widthOption: v }); }
        }),
        a.src ? el('img', { src: a.src, style: { maxWidth: '100%', height: 'auto', borderRadius: '8px', marginTop: '10px' } }) : null
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 03. FULL-WIDTH IMAGE BLOCK
  // =========================================================================
  registerBlockType('colorvision/full-width-image', {
    title: 'CV — Full-Width Image',
    description: 'Bleed-edge full viewport image presentation with optional parallax',
    icon: 'slides',
    category: 'color-vision-case-study',
    attributes: {
      src: { type: 'string', default: '' },
      alt: { type: 'string', default: '' },
      caption: { type: 'string', default: '' },
      parallax: { type: 'boolean', default: false }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Full-Width Viewport Image', '03. FULL-WIDTH IMAGE', [
        el(TextControl, {
          label: 'Image URL',
          value: a.src,
          onChange: function (v) { set({ src: v }); }
        }),
        el(TextControl, {
          label: 'Alt Text',
          value: a.alt,
          onChange: function (v) { set({ alt: v }); }
        }),
        el(TextControl, {
          label: 'Caption Text',
          value: a.caption,
          onChange: function (v) { set({ caption: v }); }
        }),
        el(ToggleControl, {
          label: 'Enable Subtle Parallax Depth',
          checked: a.parallax,
          onChange: function (v) { set({ parallax: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 04. IMAGE GALLERY BLOCK
  // =========================================================================
  registerBlockType('colorvision/gallery', {
    title: 'CV — Image Gallery',
    description: '2-column or 3-column curated image grid with caption',
    icon: 'images-alt2',
    category: 'color-vision-case-study',
    attributes: {
      eyebrow: { type: 'string', default: '' },
      heading: { type: 'string', default: '' },
      layout: { type: 'string', default: '2-column' },
      caption: { type: 'string', default: '' },
      imageUrls: { type: 'string', default: '' } // Line separated for simple zero-plugin entry
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Image Gallery Grid', '04. IMAGE GALLERY', [
        el(TextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (v) { set({ eyebrow: v }); }
        }),
        el(TextControl, {
          label: 'Gallery Heading',
          value: a.heading,
          onChange: function (v) { set({ heading: v }); }
        }),
        el(SelectControl, {
          label: 'Grid Layout',
          value: a.layout,
          options: [
            { label: '2-Column Balanced Grid', value: '2-column' },
            { label: '3-Column Detail Grid', value: '3-column' },
            { label: 'Horizontal Carousel', value: 'carousel' },
            { label: 'Editorial Masonry', value: 'masonry' }
          ],
          onChange: function (v) { set({ layout: v }); }
        }),
        el(TextareaControl, {
          label: 'Image URLs (One URL per line)',
          rows: 4,
          value: a.imageUrls,
          onChange: function (v) {
            set({ imageUrls: v });
            var urls = v.split('\n').map(function (u) { return u.trim(); }).filter(Boolean);
            set({ images: urls.map(function (u) { return { src: u, alt: 'Gallery visual' }; }) });
          }
        }),
        el(TextControl, {
          label: 'Gallery Caption',
          value: a.caption,
          onChange: function (v) { set({ caption: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 05. VIDEO BLOCK
  // =========================================================================
  registerBlockType('colorvision/video', {
    title: 'CV — Video Showcase',
    description: 'Embedded or hosted MP4 video with poster and playback controls',
    icon: 'video-alt3',
    category: 'color-vision-case-study',
    attributes: {
      src: { type: 'string', default: '' },
      poster: { type: 'string', default: '' },
      heading: { type: 'string', default: '' },
      caption: { type: 'string', default: '' },
      autoplay: { type: 'boolean', default: false },
      loop: { type: 'boolean', default: false },
      muted: { type: 'boolean', default: false }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Video Showcase', '05. VIDEO', [
        el(TextControl, {
          label: 'Video Heading',
          value: a.heading,
          onChange: function (v) { set({ heading: v }); }
        }),
        el(TextControl, {
          label: 'Video URL (.mp4 or streaming URL)',
          value: a.src,
          onChange: function (v) { set({ src: v }); }
        }),
        el(TextControl, {
          label: 'Poster Image URL (Placeholder before playing)',
          value: a.poster,
          onChange: function (v) { set({ poster: v }); }
        }),
        el(ToggleControl, {
          label: 'Autoplay (Muted by default for web compliance)',
          checked: a.autoplay,
          onChange: function (v) { set({ autoplay: v, muted: v ? true : a.muted }); }
        }),
        el(ToggleControl, {
          label: 'Loop Playback',
          checked: a.loop,
          onChange: function (v) { set({ loop: v }); }
        }),
        el(TextControl, {
          label: 'Caption Note',
          value: a.caption,
          onChange: function (v) { set({ caption: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 06. ANIMATION BLOCK
  // =========================================================================
  registerBlockType('colorvision/animation', {
    title: 'CV — Motion & Animation',
    description: 'Lottie or interactive animation asset container',
    icon: 'controls-repeat',
    category: 'color-vision-case-study',
    attributes: {
      title: { type: 'string', default: '' },
      description: { type: 'string', default: '' },
      animationType: { type: 'string', default: 'interactive' },
      assetUrl: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Motion & Animation', '06. ANIMATION', [
        el(TextControl, {
          label: 'Title',
          value: a.title,
          onChange: function (v) { set({ title: v }); }
        }),
        el(TextControl, {
          label: 'Description',
          value: a.description,
          onChange: function (v) { set({ description: v }); }
        }),
        el(SelectControl, {
          label: 'Animation Type',
          value: a.animationType,
          options: [
            { label: 'Interactive Interface Component', value: 'interactive' },
            { label: 'Lottie JSON Animation', value: 'lottie' },
            { label: 'CSS Keyframe Animation', value: 'css' }
          ],
          onChange: function (v) { set({ animationType: v }); }
        }),
        el(TextControl, {
          label: 'Asset URL (JSON or asset path)',
          value: a.assetUrl,
          onChange: function (v) { set({ assetUrl: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 07. BEFORE / AFTER COMPARISON BLOCK
  // =========================================================================
  registerBlockType('colorvision/before-after', {
    title: 'CV — Before / After',
    description: 'Interactive visual comparison between initial state and design solution',
    icon: 'image-rotate',
    category: 'color-vision-case-study',
    attributes: {
      eyebrow: { type: 'string', default: '' },
      heading: { type: 'string', default: '' },
      description: { type: 'string', default: '' },
      beforeSrc: { type: 'string', default: '' },
      afterSrc: { type: 'string', default: '' },
      beforeLabel: { type: 'string', default: 'Before' },
      afterLabel: { type: 'string', default: 'After' },
      caption: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Before / After Comparison', '07. BEFORE / AFTER', [
        el(TextControl, {
          label: 'Eyebrow',
          value: a.eyebrow,
          onChange: function (v) { set({ eyebrow: v }); }
        }),
        el(TextControl, {
          label: 'Heading',
          value: a.heading,
          onChange: function (v) { set({ heading: v }); }
        }),
        el(TextareaControl, {
          label: 'Summary of Changes',
          rows: 2,
          value: a.description,
          onChange: function (v) { set({ description: v }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
          el('div', null,
            el(TextControl, {
              label: 'Before Image URL',
              value: a.beforeSrc,
              onChange: function (v) { set({ beforeSrc: v }); }
            }),
            el(TextControl, {
              label: 'Before Badge Label',
              value: a.beforeLabel,
              onChange: function (v) { set({ beforeLabel: v }); }
            })
          ),
          el('div', null,
            el(TextControl, {
              label: 'After Image URL',
              value: a.afterSrc,
              onChange: function (v) { set({ afterSrc: v }); }
            }),
            el(TextControl, {
              label: 'After Badge Label',
              value: a.afterLabel,
              onChange: function (v) { set({ afterLabel: v }); }
            })
          )
        ),
        el(TextControl, {
          label: 'Caption Note',
          value: a.caption,
          onChange: function (v) { set({ caption: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 08. TWO-COLUMN CONTENT BLOCK
  // =========================================================================
  registerBlockType('colorvision/two-column', {
    title: 'CV — Two-Column Content',
    description: 'Split section with editorial copy on one side and feature visual on the other',
    icon: 'columns',
    category: 'color-vision-case-study',
    attributes: {
      layout: { type: 'string', default: 'text-left' },
      eyebrow: { type: 'string', default: '' },
      heading: { type: 'string', default: '' },
      content: { type: 'string', default: '' },
      bullets: { type: 'string', default: '' },
      mediaSrc: { type: 'string', default: '' },
      mediaAlt: { type: 'string', default: '' },
      caption: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Two-Column Content', '08. TWO-COLUMN CONTENT', [
        el(SelectControl, {
          label: 'Layout Orientation',
          value: a.layout,
          options: [
            { label: 'Text Left · Media Right', value: 'text-left' },
            { label: 'Media Left · Text Right', value: 'text-right' }
          ],
          onChange: function (v) { set({ layout: v }); }
        }),
        el(TextControl, {
          label: 'Eyebrow',
          value: a.eyebrow,
          onChange: function (v) { set({ eyebrow: v }); }
        }),
        el(TextControl, {
          label: 'Heading',
          value: a.heading,
          onChange: function (v) { set({ heading: v }); }
        }),
        el(TextareaControl, {
          label: 'Text Paragraphs (One per line)',
          rows: 3,
          value: a.content,
          onChange: function (v) { set({ content: v }); }
        }),
        el(TextareaControl, {
          label: 'Bullet Points (One per line)',
          rows: 2,
          value: a.bullets,
          onChange: function (v) { set({ bullets: v }); }
        }),
        el(TextControl, {
          label: 'Media Image URL',
          value: a.mediaSrc,
          onChange: function (v) { set({ mediaSrc: v }); }
        }),
        el(TextControl, {
          label: 'Media Alt Text',
          value: a.mediaAlt,
          onChange: function (v) { set({ mediaAlt: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 09. STATISTICS BLOCK
  // =========================================================================
  registerBlockType('colorvision/statistics', {
    title: 'CV — Statistics & Metrics',
    description: 'Impact metrics grid with numerical values, labels and descriptions',
    icon: 'chart-bar',
    category: 'color-vision-case-study',
    attributes: {
      eyebrow: { type: 'string', default: '' },
      heading: { type: 'string', default: '' },
      rawItems: { type: 'string', default: '+45% | User Conversion | Measurable increase in product onboarding completion\n2.4x | Velocity | Faster component integration across product teams' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Statistics & Metrics', '09. STATISTICS', [
        el(TextControl, {
          label: 'Eyebrow',
          value: a.eyebrow,
          onChange: function (v) { set({ eyebrow: v }); }
        }),
        el(TextControl, {
          label: 'Heading',
          value: a.heading,
          onChange: function (v) { set({ heading: v }); }
        }),
        el(TextareaControl, {
          label: 'Metric Items (Format: Value | Label | Description — one per line)',
          rows: 4,
          value: a.rawItems,
          onChange: function (v) {
            set({ rawItems: v });
            var lines = v.split('\n').filter(Boolean);
            var parsed = lines.map(function (line) {
              var parts = line.split('|').map(function (p) { return p.trim(); });
              return {
                value: parts[0] || '',
                label: parts[1] || '',
                description: parts[2] || ''
              };
            });
            set({ items: parsed });
          }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 10. QUOTE BLOCK
  // =========================================================================
  registerBlockType('colorvision/quote', {
    title: 'CV — Quote / Testimonial',
    description: 'Editorial pull quote with author role, company name, and avatar',
    icon: 'format-quote',
    category: 'color-vision-case-study',
    attributes: {
      quote: { type: 'string', default: '' },
      author: { type: 'string', default: '' },
      role: { type: 'string', default: '' },
      company: { type: 'string', default: '' },
      avatarSrc: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Editorial Quote', '10. QUOTE', [
        el(TextareaControl, {
          label: 'Quote Body Text',
          rows: 3,
          value: a.quote,
          onChange: function (v) { set({ quote: v }); }
        }),
        el(TextControl, {
          label: 'Author Name',
          value: a.author,
          onChange: function (v) { set({ author: v }); }
        }),
        el(TextControl, {
          label: 'Role / Title',
          value: a.role,
          onChange: function (v) { set({ role: v }); }
        }),
        el(TextControl, {
          label: 'Company Name',
          value: a.company,
          onChange: function (v) { set({ company: v }); }
        }),
        el(TextControl, {
          label: 'Avatar Image URL (Optional)',
          value: a.avatarSrc,
          onChange: function (v) { set({ avatarSrc: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 11. PROJECT METADATA BLOCK
  // =========================================================================
  registerBlockType('colorvision/project-metadata', {
    title: 'CV — Project Metadata Specs',
    description: 'Case study overview strip with client, industry, year, duration, services and tools',
    icon: 'info-outline',
    category: 'color-vision-case-study',
    attributes: {
      client: { type: 'string', default: '' },
      industry: { type: 'string', default: '' },
      year: { type: 'string', default: '2025' },
      duration: { type: 'string', default: '8 Weeks' },
      services: { type: 'string', default: 'UI/UX Design, Design System' },
      tools: { type: 'string', default: 'Figma, React' },
      liveUrl: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Project Metadata Specs', '11. PROJECT METADATA', [
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
          el(TextControl, {
            label: 'Client Partner',
            value: a.client,
            onChange: function (v) { set({ client: v }); }
          }),
          el(TextControl, {
            label: 'Industry',
            value: a.industry,
            onChange: function (v) { set({ industry: v }); }
          })
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
          el(TextControl, {
            label: 'Year',
            value: a.year,
            onChange: function (v) { set({ year: v }); }
          }),
          el(TextControl, {
            label: 'Duration',
            value: a.duration,
            onChange: function (v) { set({ duration: v }); }
          })
        ),
        el(TextControl, {
          label: 'Services (Comma Separated)',
          value: a.services,
          onChange: function (v) { set({ services: v }); }
        }),
        el(TextControl, {
          label: 'Tools & Technologies (Comma Separated)',
          value: a.tools,
          onChange: function (v) { set({ tools: v }); }
        }),
        el(TextControl, {
          label: 'Live Project Link (Optional)',
          value: a.liveUrl,
          onChange: function (v) { set({ liveUrl: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 12. SPACER & DIVIDER BLOCK
  // =========================================================================
  registerBlockType('colorvision/spacer-divider', {
    title: 'CV — Spacer & Divider',
    description: 'Clean architectural spacing and subtle border separator',
    icon: 'minus',
    category: 'color-vision-case-study',
    attributes: {
      spacing: { type: 'string', default: 'medium' },
      showDivider: { type: 'boolean', default: true }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;

      return createCard('Spacer & Divider', '12. SPACER / DIVIDER', [
        el(SelectControl, {
          label: 'Spacing Height',
          value: a.spacing,
          options: [
            { label: 'Small (32px)', value: 'small' },
            { label: 'Medium (64px)', value: 'medium' },
            { label: 'Large (96px)', value: 'large' }
          ],
          onChange: function (v) { set({ spacing: v }); }
        }),
        el(ToggleControl, {
          label: 'Display Subtle Hairline Divider Line',
          checked: a.showDivider,
          onChange: function (v) { set({ showDivider: v }); }
        })
      ]);
    },
    save: function () { return null; }
  });

})(window.wp);
