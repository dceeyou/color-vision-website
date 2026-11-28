(function (wp) {
  var registerBlockType = wp.blocks.registerBlockType;
  var el = wp.element.createElement;
  var useState = wp.element.useState;
  var useRef = wp.element.useRef;
  var useEffect = wp.element.useEffect;
  var useLayoutEffect = wp.element.useLayoutEffect;

  var components = wp.components;
  var blockEditor = wp.blockEditor;
  var useBlockProps = (blockEditor && blockEditor.useBlockProps) ? blockEditor.useBlockProps : function (p) { return p; };

  var ToggleControl = components.ToggleControl;
  var PanelBody = components.PanelBody;
  var InspectorControls = blockEditor.InspectorControls || (wp.editor && wp.editor.InspectorControls);

  var cardStyle = {
    padding: '24px',
    background: '#0e1017',
    color: '#F4F2ED',
    borderRadius: '12px',
    border: '1px solid rgba(255, 81, 8, 0.35)',
    marginBottom: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  var disabledCardStyle = {
    padding: '24px',
    background: '#161820',
    color: '#8E9098',
    borderRadius: '12px',
    border: '1px dashed rgba(255, 255, 255, 0.2)',
    marginBottom: '20px',
    opacity: 0.75,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  var headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '12px'
  };

  var badgeStyle = {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    color: '#FF5108',
  };

  var statusBadgeStyle = function (isEnabled) {
    return {
      fontSize: '11px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.1em',
      padding: '4px 10px',
      borderRadius: '20px',
      background: isEnabled ? 'rgba(37, 211, 102, 0.15)' : 'rgba(255, 81, 8, 0.15)',
      color: isEnabled ? '#25D366' : '#FF5108',
      border: isEnabled ? '1px solid rgba(37, 211, 102, 0.3)' : '1px solid rgba(255, 81, 8, 0.3)'
    };
  };

  var manageLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '12px',
    padding: '8px 14px',
    borderRadius: '6px',
    background: 'rgba(255, 81, 8, 0.12)',
    color: '#FF5108',
    textDecoration: 'none',
    fontSize: '12px',
    fontWeight: '600',
    letterSpacing: '0.05em'
  };

  var inputLabelStyle = {
    display: 'block',
    fontSize: '11px',
    fontWeight: '600',
    color: '#8E9098',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '6px'
  };

  var inputStyle = {
    width: '100%',
    padding: '10px 14px',
    background: '#161820',
    color: '#F4F2ED',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  var textareaStyle = {
    width: '100%',
    padding: '10px 14px',
    background: '#161820',
    color: '#F4F2ED',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '6px',
    fontSize: '14px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    lineHeight: '1.6',
    boxSizing: 'border-box',
    outline: 'none',
    resize: 'vertical',
    transition: 'border-color 0.2s',
  };

  // =========================================================================
  // STABLE INPUT CONTROLS (Zero Cursor-Jumping & Stable Focus)
  // Maintains local selectionStart/selectionEnd and restores immediately on render
  // =========================================================================
  function StableTextControl(props) {
    var initialVal = (props.value !== undefined && props.value !== null) ? String(props.value) : '';
    var state = useState(initialVal);
    var localVal = state[0];
    var setLocalVal = state[1];

    var inputRef = useRef(null);
    var cursorRef = useRef(null);
    var isTypingRef = useRef(false);

    useEffect(function () {
      if (props.value !== undefined && props.value !== null) {
        var strProp = String(props.value);
        if (strProp !== localVal && !isTypingRef.current) {
          setLocalVal(strProp);
        }
      }
    }, [props.value]);

    useLayoutEffect(function () {
      if (inputRef.current && cursorRef.current !== null) {
        try {
          inputRef.current.setSelectionRange(cursorRef.current.start, cursorRef.current.end);
        } catch (err) {}
        cursorRef.current = null;
      }
      isTypingRef.current = false;
    });

    function handleChange(e) {
      var nextVal = e.target.value;
      isTypingRef.current = true;
      cursorRef.current = {
        start: e.target.selectionStart,
        end: e.target.selectionEnd
      };
      setLocalVal(nextVal);
      props.onChange(nextVal);
    }

    return el('div', { style: { marginBottom: '14px' } },
      props.label && el('label', { style: inputLabelStyle }, props.label),
      el('input', {
        ref: inputRef,
        type: props.type || 'text',
        value: localVal,
        onChange: handleChange,
        placeholder: props.placeholder || '',
        style: inputStyle,
        onFocus: function (e) {
          e.target.style.borderColor = '#FF5108';
        },
        onBlur: function (e) {
          e.target.style.borderColor = 'rgba(255, 255, 255, 0.15)';
        }
      })
    );
  }

  function StableTextareaControl(props) {
    var initialVal = (props.value !== undefined && props.value !== null) ? String(props.value) : '';
    var state = useState(initialVal);
    var localVal = state[0];
    var setLocalVal = state[1];

    var textareaRef = useRef(null);
    var cursorRef = useRef(null);
    var isTypingRef = useRef(false);

    useEffect(function () {
      if (props.value !== undefined && props.value !== null) {
        var strProp = String(props.value);
        if (strProp !== localVal && !isTypingRef.current) {
          setLocalVal(strProp);
        }
      }
    }, [props.value]);

    useLayoutEffect(function () {
      if (textareaRef.current && cursorRef.current !== null) {
        try {
          textareaRef.current.setSelectionRange(cursorRef.current.start, cursorRef.current.end);
        } catch (err) {}
        cursorRef.current = null;
      }
      isTypingRef.current = false;
    });

    function handleChange(e) {
      var nextVal = e.target.value;
      isTypingRef.current = true;
      cursorRef.current = {
        start: e.target.selectionStart,
        end: e.target.selectionEnd
      };
      setLocalVal(nextVal);
      props.onChange(nextVal);
    }

    return el('div', { style: { marginBottom: '14px' } },
      props.label && el('label', { style: inputLabelStyle }, props.label),
      el('textarea', {
        ref: textareaRef,
        rows: props.rows || 3,
        value: localVal,
        onChange: handleChange,
        placeholder: props.placeholder || '',
        style: textareaStyle,
        onFocus: function (e) {
          e.target.style.borderColor = '#FF5108';
        },
        onBlur: function (e) {
          e.target.style.borderColor = 'rgba(255, 255, 255, 0.15)';
        }
      })
    );
  }

  function renderInspector(props, extraControls) {
    var isEnabled = props.attributes.isEnabled !== false;
    return el(InspectorControls, null,
      el(PanelBody, { title: 'Section Settings', initialOpen: true },
        el(ToggleControl, {
          label: 'Show on Homepage',
          help: isEnabled ? 'Visible to visitors on the live website.' : 'Hidden from the live website (saved in CMS).',
          checked: isEnabled,
          onChange: function (val) { props.setAttributes({ isEnabled: val }); }
        }),
        extraControls || null
      )
    );
  }

  function renderSectionHeader(sectionNum, title, isEnabled) {
    return el('div', { style: headerStyle },
      el('div', null,
        el('span', { style: badgeStyle }, 'HOMEPAGE SECTION ' + sectionNum),
        el('h3', { style: { margin: '4px 0 0 0', fontSize: '18px', color: '#F4F2ED', fontWeight: '700' } }, title)
      ),
      el('span', { style: statusBadgeStyle(isEnabled) }, isEnabled ? '● Active on Site' : '○ Disabled / Hidden')
    );
  }

  // =========================================================================
  // 1. HERO SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-hero', {
    title: 'CV Home — 01 Hero',
    description: 'Homepage Hero section with kinetic typography and primary/secondary CTAs',
    icon: 'cover-image',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'INDEPENDENT DESIGN STUDIO · SRI LANKA' },
      headingLine1: { type: 'string', default: 'WE TRANSFORM' },
      headingLine2: { type: 'string', default: 'IDEAS INTO' },
      headingHighlight: { type: 'string', default: 'EXPERIENCES.' },
      description: { type: 'string', default: 'Strategy, creativity and thoughtful design come together to shape distinctive brands, intuitive digital products and meaningful digital experiences.' },
      primaryCtaLabel: { type: 'string', default: 'VIEW OUR WORK →' },
      primaryCtaUrl: { type: 'string', default: '#work' },
      secondaryCtaLabel: { type: 'string', default: 'START A PROJECT →' },
      secondaryCtaUrl: { type: 'string', default: '/contact' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-hero'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('01', 'Hero & Studio Headline', isEnabled),
        el(StableTextControl, {
          label: 'Eyebrow Tagline',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' } },
          el(StableTextControl, {
            label: 'Heading Line 1',
            value: a.headingLine1,
            onChange: function (val) { props.setAttributes({ headingLine1: val }); }
          }),
          el(StableTextControl, {
            label: 'Heading Line 2',
            value: a.headingLine2,
            onChange: function (val) { props.setAttributes({ headingLine2: val }); }
          }),
          el(StableTextControl, {
            label: 'Highlight Word (Orange)',
            value: a.headingHighlight,
            onChange: function (val) { props.setAttributes({ headingHighlight: val }); }
          })
        ),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 3,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
          el(StableTextControl, {
            label: 'Primary CTA Button Label',
            value: a.primaryCtaLabel,
            onChange: function (val) { props.setAttributes({ primaryCtaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'Primary CTA URL / Anchor',
            value: a.primaryCtaUrl,
            onChange: function (val) { props.setAttributes({ primaryCtaUrl: val }); }
          })
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
          el(StableTextControl, {
            label: 'Secondary CTA Button Label',
            value: a.secondaryCtaLabel,
            onChange: function (val) { props.setAttributes({ secondaryCtaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'Secondary CTA URL / Link',
            value: a.secondaryCtaUrl,
            onChange: function (val) { props.setAttributes({ secondaryCtaUrl: val }); }
          })
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 2. MARQUEE TICKER SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-marquee', {
    title: 'CV Home — 02 Marquee',
    description: 'Horizontal looping marquee ticker showcasing studio disciplines',
    icon: 'format-status',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      text: { type: 'string', default: 'BRAND IDENTITY · UI/UX DESIGN · DIGITAL PRODUCTS · DESIGN SYSTEMS · CREATIVE DIRECTION' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-marquee'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('02', 'Discipline Marquee Ticker', isEnabled),
        el(StableTextareaControl, {
          label: 'Ticker Loop Text (Separated by middle dots ·)',
          rows: 2,
          value: a.text,
          onChange: function (val) { props.setAttributes({ text: val }); }
        })
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 3. SERVICES SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-services', {
    title: 'CV Home — 03 Services',
    description: 'Services accordion section linking to individual service records',
    icon: 'admin-tools',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'WHAT WE DO' },
      heading: { type: 'string', default: 'Capabilities built for clarity and impact' },
      description: { type: 'string', default: 'We help businesses articulate what they stand for and design digital products people love to use.' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-services'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('03', 'Services Showcase', isEnabled),
        el(StableTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el(StableTextControl, {
          label: 'Section Heading',
          value: a.heading,
          onChange: function (val) { props.setAttributes({ heading: val }); }
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' } },
          el('p', { style: { fontSize: '13px', color: '#8E9098', margin: '0 0 8px 0' } },
            'This section dynamically loads the 6 published Services (01 Brand Identity through 06 Visual Communication).'
          ),
          el('a', { href: '/wp-admin/edit.php?post_type=services', style: manageLinkStyle }, 'Manage Services in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 4. SELECTED WORK (PROJECTS) SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-work', {
    title: 'CV Home — 04 Selected Work',
    description: 'Portfolio grid showcasing featured case studies with filter tabs',
    icon: 'portfolio',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'SELECTED WORK' },
      heading: { type: 'string', default: 'Purposeful design across brands & products' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-work'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('04', 'Selected Work Portfolio', isEnabled),
        el(StableTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el(StableTextControl, {
          label: 'Section Heading',
          value: a.heading,
          onChange: function (val) { props.setAttributes({ heading: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' } },
          el('p', { style: { fontSize: '13px', color: '#8E9098', margin: '0 0 8px 0' } },
            'This section dynamically renders projects from your Projects collection. Projects set to "Coming Soon" appear with an editorial blurred lock.'
          ),
          el('a', { href: '/wp-admin/edit.php?post_type=projects', style: manageLinkStyle }, 'Manage Projects in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 5. PROCESS METHODOLOGY SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-process', {
    title: 'CV Home — 05 Process',
    description: 'Interactive five-stage process selector (01 DISCOVER through 05 DELIVER)',
    icon: 'randomize',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'OUR PROCESS' },
      heading: { type: 'string', default: 'A disciplined path from problem to product' },
      description: { type: 'string', default: 'We follow a focused, five-stage methodology engineered for clarity, momentum and craft.' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-process'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('05', 'Process Methodology', isEnabled),
        el(StableTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el(StableTextControl, {
          label: 'Section Heading',
          value: a.heading,
          onChange: function (val) { props.setAttributes({ heading: val }); }
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' } },
          el('p', { style: { fontSize: '13px', color: '#8E9098', margin: '0 0 8px 0' } },
            'Renders the 5 canonical steps (01 DISCOVER, 02 DEFINE, 03 DESIGN, 04 REFINE, 05 DELIVER).'
          ),
          el('a', { href: '/wp-admin/edit.php?post_type=process_steps', style: manageLinkStyle }, 'Manage Process Steps in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 6. ABOUT STATEMENT SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-about', {
    title: 'CV Home — 06 About Statement',
    description: 'Studio philosophy statement with expanding orange accent line and link to /about',
    icon: 'info',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'ABOUT COLOR VISION' },
      heading: { type: 'string', default: 'We turn ideas into clear, meaningful experiences.' },
      description: { type: 'string', default: 'Color Vision is an independent design studio based in Sri Lanka, working across brand identity, UI/UX design, digital products, websites, design systems, and visual communication.' },
      secondaryDescription: { type: 'string', default: "We believe good design sits between what a business needs to achieve and what people need to understand. That's why we don't begin with colours, screens, or trends. We begin with the problem." },
      ctaLabel: { type: 'string', default: "LET'S TALK ABOUT YOUR PROJECT" },
      ctaUrl: { type: 'string', default: '/contact' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-about'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('06', 'About Statement', isEnabled),
        el(StableTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el(StableTextControl, {
          label: 'Primary Heading',
          value: a.heading,
          onChange: function (val) { props.setAttributes({ heading: val }); }
        }),
        el(StableTextareaControl, {
          label: 'Primary Statement Paragraph',
          rows: 3,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el(StableTextareaControl, {
          label: 'Secondary Supporting Paragraph',
          rows: 3,
          value: a.secondaryDescription,
          onChange: function (val) { props.setAttributes({ secondaryDescription: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' } },
          el(StableTextControl, {
            label: 'CTA Button Label',
            value: a.ctaLabel,
            onChange: function (val) { props.setAttributes({ ctaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'CTA Link Destination',
            value: a.ctaUrl,
            onChange: function (val) { props.setAttributes({ ctaUrl: val }); }
          })
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 7. TESTIMONIALS SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-testimonials', {
    title: 'CV Home — 07 Testimonials',
    description: 'Client quotes carousel showcasing partner perspectives',
    icon: 'testimonial',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'CLIENT PERSPECTIVES' },
      heading: { type: 'string', default: 'What clients say about collaborating with Color Vision' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-testimonials'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('07', 'Client Perspectives', isEnabled),
        el(StableTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el(StableTextControl, {
          label: 'Section Heading',
          value: a.heading,
          onChange: function (val) { props.setAttributes({ heading: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' } },
          el('p', { style: { fontSize: '13px', color: '#8E9098', margin: '0 0 8px 0' } },
            'Renders published partner testimonials in an interactive carousel.'
          ),
          el('a', { href: '/wp-admin/edit.php?post_type=testimonials', style: manageLinkStyle }, 'Manage Testimonials in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 8. FAQ SECTION BLOCK
  // =========================================================================
  registerBlockType('colorvision/home-faq', {
    title: 'CV Home — 08 FAQ',
    description: 'Frequently Asked Questions accordion section',
    icon: 'editor-help',
    category: 'color-vision-homepage',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'GOOD TO KNOW / FAQ' },
      heading: { type: 'string', default: 'Frequently Asked Questions' },
      description: { type: 'string', default: 'Have questions about working with Color Vision? Find answers to some of the things clients commonly ask before starting a project.' }
    },
    edit: function (props) {
      var a = props.attributes;
      var isEnabled = a.isEnabled !== false;
      var blockProps = useBlockProps({
        style: isEnabled ? cardStyle : disabledCardStyle,
        className: 'cv-homepage-section cv-home-faq'
      });

      return el('div', blockProps,
        renderInspector(props),
        renderSectionHeader('08', 'Frequently Asked Questions', isEnabled),
        el(StableTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { props.setAttributes({ eyebrow: val }); }
        }),
        el(StableTextControl, {
          label: 'Section Heading',
          value: a.heading,
          onChange: function (val) { props.setAttributes({ heading: val }); }
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.06)' } },
          el('p', { style: { fontSize: '13px', color: '#8E9098', margin: '0 0 8px 0' } },
            'Renders published FAQ question & answer items in an expandable accordion.'
          ),
          el('a', { href: '/wp-admin/edit.php?post_type=faqs', style: manageLinkStyle }, 'Manage FAQs in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

})(window.wp);
