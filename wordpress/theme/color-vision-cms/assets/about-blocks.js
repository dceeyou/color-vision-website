(function (wp) {
  var registerBlockType = wp.blocks.registerBlockType;
  var el = wp.element.createElement;
  var useState = wp.element.useState;
  var useRef = wp.element.useRef;
  var useEffect = wp.element.useEffect;

  var components = wp.components;
  var blockEditor = wp.blockEditor;
  var useBlockProps = (blockEditor && blockEditor.useBlockProps) ? blockEditor.useBlockProps : function (p) { return p; };

  var ToggleControl = components.ToggleControl;
  var PanelBody = components.PanelBody;
  var InspectorControls = blockEditor.InspectorControls || (wp.editor && wp.editor.InspectorControls);
  var MediaUpload = (blockEditor && blockEditor.MediaUpload) ? blockEditor.MediaUpload : (wp.editor && wp.editor.MediaUpload);

  // Common Card Styles
  var cardStyle = {
    padding: '24px',
    background: '#FFFFFF',
    color: '#20242B',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.08)',
    marginBottom: '24px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  var disabledCardStyle = {
    padding: '24px',
    background: '#F9FAFB',
    color: '#737B87',
    borderRadius: '12px',
    border: '1px dashed #D1D5DB',
    marginBottom: '24px',
    opacity: 0.85,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  var headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '18px',
    borderBottom: '1px solid #F3F4F6',
    paddingBottom: '14px',
    flexWrap: 'wrap',
    gap: '8px'
  };

  var badgeStyle = {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: '#FF5108'
  };

  var statusBadgeStyle = function (isEnabled) {
    return {
      fontSize: '11px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.08em',
      padding: '4px 10px',
      borderRadius: '20px',
      background: isEnabled ? '#ECFDF5' : '#FFF0E9',
      color: isEnabled ? '#16A34A' : '#FF5108',
      border: isEnabled ? '1px solid #A7F3D0' : '1px solid #FED7AA'
    };
  };

  var inputLabelStyle = {
    display: 'block',
    fontSize: '11.5px',
    fontWeight: '600',
    color: '#737B87',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '6px'
  };

  var inputStyle = {
    width: '100%',
    padding: '8px 12px',
    background: '#FFFFFF',
    color: '#20242B',
    border: '1px solid #E5E7EB',
    borderRadius: '6px',
    fontSize: '13px',
    lineHeight: '1.5',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.15s ease',
    marginBottom: '14px'
  };

  var textareaStyle = {
    width: '100%',
    padding: '8px 12px',
    background: '#FFFFFF',
    color: '#20242B',
    border: '1px solid #E5E7EB',
    borderRadius: '6px',
    fontSize: '13px',
    lineHeight: '1.5',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.15s ease',
    marginBottom: '14px',
    resize: 'vertical'
  };

  var previewContainerStyle = {
    background: '#08090D',
    color: '#F4F2ED',
    borderRadius: '8px',
    padding: '24px',
    marginTop: '16px',
    border: '1px solid rgba(255, 255, 255, 0.08)'
  };

  // Stable Buffered Inputs (Zero Cursor Jumping)
  function BufferedTextControl(props) {
    var [val, setVal] = useState(props.value || '');
    var timerRef = useRef(null);

    useEffect(function () {
      setVal(props.value || '');
    }, [props.value]);

    function handleChange(e) {
      var next = e.target.value;
      setVal(next);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(function () {
        props.onChange(next);
      }, 150);
    }

    function handleBlur() {
      if (timerRef.current) clearTimeout(timerRef.current);
      props.onChange(val);
    }

    return el('div', null,
      props.label && el('label', { style: inputLabelStyle }, props.label),
      el('input', {
        type: 'text',
        value: val,
        placeholder: props.placeholder,
        style: inputStyle,
        onChange: handleChange,
        onBlur: handleBlur
      })
    );
  }

  function BufferedTextareaControl(props) {
    var [val, setVal] = useState(props.value || '');
    var timerRef = useRef(null);

    useEffect(function () {
      setVal(props.value || '');
    }, [props.value]);

    function handleChange(e) {
      var next = e.target.value;
      setVal(next);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(function () {
        props.onChange(next);
      }, 150);
    }

    function handleBlur() {
      if (timerRef.current) clearTimeout(timerRef.current);
      props.onChange(val);
    }

    return el('div', null,
      props.label && el('label', { style: inputLabelStyle }, props.label),
      el('textarea', {
        rows: props.rows || 3,
        value: val,
        placeholder: props.placeholder,
        style: textareaStyle,
        onChange: handleChange,
        onBlur: handleBlur
      })
    );
  }

  // Highlighted Heading Control Component
  function HighlightedHeadingControl(props) {
    var a = props.attributes;
    var setAttributes = props.setAttributes;
    var headingField = props.headingField || 'headingLine1';
    var defaultHeading = props.defaultHeading || '';

    var textBefore = a.headingTextBefore !== undefined ? a.headingTextBefore : (headingField === 'headingLine1' ? (a.headingLine1 || '') : (a[headingField] || defaultHeading));
    var highlightedText = a.highlightedText !== undefined ? a.highlightedText : (headingField === 'headingLine1' ? (a.headingLine2 || '') : '');
    var textAfter = a.headingTextAfter !== undefined ? a.headingTextAfter : '';
    var highlightStyle = a.highlightStyle || 'text-color-underline';
    var highlightColor = a.highlightColor || '#FF5108';
    var enableUnderline = a.enableUnderline !== false;
    var underlineColor = a.underlineColor || '#FF5108';

    function updateHighlight(newBefore, newHigh, newAfter) {
      var updates = {
        headingTextBefore: newBefore,
        highlightedText: newHigh,
        headingTextAfter: newAfter
      };
      if (headingField === 'headingLine1') {
        updates.headingLine1 = newBefore || a.headingLine1;
        updates.headingLine2 = newHigh || a.headingLine2;
      } else {
        var combined = [newBefore, newHigh, newAfter].filter(Boolean).join(' ');
        if (combined) updates[headingField] = combined;
      }
      setAttributes(updates);
    }

    return el('div', {
      style: {
        background: '#FAFAFB',
        border: '1px solid #E5E7EB',
        borderRadius: '10px',
        padding: '16px',
        marginBottom: '16px'
      }
    },
      el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' } },
        el('div', { style: { fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#FF5108' } }, 'Highlighted Heading System'),
        el('span', { style: { fontSize: '11px', color: '#737B87' } }, 'Reusable Color Vision Feature')
      ),
      el(BufferedTextControl, {
        label: '1. Text Before Highlight',
        value: textBefore,
        placeholder: 'e.g. Design with purpose.',
        onChange: function (val) { updateHighlight(val, highlightedText, textAfter); }
      }),
      el(BufferedTextControl, {
        label: '2. Highlighted Text / Phrase',
        value: highlightedText,
        placeholder: 'e.g. Create with intention.',
        onChange: function (val) { updateHighlight(textBefore, val, textAfter); }
      }),
      el(BufferedTextControl, {
        label: '3. Text After Highlight (Optional)',
        value: textAfter,
        placeholder: 'e.g. for modern brands.',
        onChange: function (val) { updateHighlight(textBefore, highlightedText, val); }
      }),
      el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '12px' } },
        el('div', null,
          el('label', { style: inputLabelStyle }, 'Highlight Appearance'),
          el('select', {
            value: highlightStyle,
            style: inputStyle,
            onChange: function (e) { setAttributes({ highlightStyle: e.target.value }); }
          },
            el('option', { value: 'text-color-underline' }, 'Text Colour + Underline (Default)'),
            el('option', { value: 'text-color' }, 'Text Colour Only'),
            el('option', { value: 'italic-emphasis' }, 'Italic Emphasis'),
            el('option', { value: 'accent-background' }, 'Accent Background')
          )
        ),
        el('div', null,
          el('label', { style: inputLabelStyle }, 'Highlight Colour'),
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            el('input', {
              type: 'color',
              value: highlightColor,
              style: { width: '38px', height: '38px', padding: 0, border: '1px solid #E5E7EB', borderRadius: '6px', cursor: 'pointer' },
              onChange: function (e) { setAttributes({ highlightColor: e.target.value }); }
            }),
            el('input', {
              type: 'text',
              value: highlightColor,
              style: Object.assign({}, inputStyle, { marginBottom: 0 }),
              onChange: function (e) { setAttributes({ highlightColor: e.target.value }); }
            })
          )
        )
      )
    );
  }

  // =========================================================================
  // BLOCK 1: ABOUT HERO & INTRO
  // =========================================================================
  registerBlockType('colorvision/about-hero', {
    title: 'CV About — 01 Introduction & Hero',
    icon: 'welcome-view-site',
    category: 'color-vision-about',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'about-sec-hero' },
      eyebrow: { type: 'string', default: 'ABOUT COLOR VISION / CREATIVE DESIGN TEAM' },
      headingLine1: { type: 'string', default: 'Design with purpose.' },
      headingLine2: { type: 'string', default: 'Create with intention.' },
      description: { type: 'string', default: 'Color Vision brings together creative thinking, professional design expertise and intelligent workflows to create meaningful digital experiences and distinctive brand identities.' },
      primaryCtaLabel: { type: 'string', default: 'EXPLORE OUR STORY' },
      primaryCtaUrl: { type: 'string', default: '#story' },
      secondaryCtaLabel: { type: 'string', default: 'MEET THE FOUNDER' },
      secondaryCtaUrl: { type: 'string', default: '#founder' },
      headingTextBefore: { type: 'string', default: 'Design with purpose.' },
      highlightedText: { type: 'string', default: 'Create with intention.' },
      headingTextAfter: { type: 'string', default: '' },
      highlightStyle: { type: 'string', default: 'text-color-underline' },
      highlightColor: { type: 'string', default: '#FF5108' },
      enableUnderline: { type: 'boolean', default: true },
      underlineColor: { type: 'string', default: '#FF5108' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        InspectorControls && el(InspectorControls, null,
          el(PanelBody, { title: 'Section Controls', initialOpen: true },
            el(ToggleControl, {
              label: 'Enable Section',
              checked: a.isEnabled,
              onChange: function (val) { set({ isEnabled: val }); }
            })
          )
        ),
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '01. ABOUT HERO & INTRO'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Page Introduction & Headline')
          ),
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '10px' } },
            el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled'),
            el(ToggleControl, {
              checked: a.isEnabled,
              onChange: function (val) { set({ isEnabled: val }); }
            })
          )
        ),
        el(BufferedTextControl, {
          label: 'Eyebrow Tagline',
          value: a.eyebrow,
          onChange: function (val) { set({ eyebrow: val }); }
        }),
        el(HighlightedHeadingControl, {
          attributes: a,
          setAttributes: set
        }),
        el(BufferedTextareaControl, {
          label: 'Hero Supporting Description',
          rows: 3,
          value: a.description,
          onChange: function (val) { set({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' } },
          el('div', null,
            el(BufferedTextControl, {
              label: 'Primary CTA Button Label',
              value: a.primaryCtaLabel,
              onChange: function (val) { set({ primaryCtaLabel: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Primary CTA URL / Anchor',
              value: a.primaryCtaUrl,
              onChange: function (val) { set({ primaryCtaUrl: val }); }
            })
          ),
          el('div', null,
            el(BufferedTextControl, {
              label: 'Secondary CTA Button Label',
              value: a.secondaryCtaLabel,
              onChange: function (val) { set({ secondaryCtaLabel: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Secondary CTA URL / Anchor',
              value: a.secondaryCtaUrl,
              onChange: function (val) { set({ secondaryCtaUrl: val }); }
            })
          )
        ),
        // Live Visual Preview
        el('div', { style: previewContainerStyle },
          el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' } },
            el('span', { style: { width: '6px', height: '6px', borderRadius: '50%', background: '#FF5108', display: 'inline-block' } }),
            el('span', { style: { fontSize: '11px', fontWeight: '600', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8E9098' } }, a.eyebrow)
          ),
          el('div', { style: { fontSize: '26px', fontWeight: '800', lineHeight: '1.15', color: '#F4F2ED', marginBottom: '12px' } },
            a.headingTextBefore && el('span', null, a.headingTextBefore + ' '),
            a.highlightedText && el('span', {
              style: {
                color: a.highlightColor || '#FF5108',
                borderBottom: (a.enableUnderline !== false) ? ('2px solid ' + (a.underlineColor || '#FF5108')) : 'none',
                fontStyle: a.highlightStyle === 'italic-emphasis' ? 'italic' : 'normal',
                background: a.highlightStyle === 'accent-background' ? 'rgba(255,81,8,0.15)' : 'transparent',
                padding: a.highlightStyle === 'accent-background' ? '0 4px' : '0'
              }
            }, a.highlightedText),
            a.headingTextAfter && el('span', null, ' ' + a.headingTextAfter)
          ),
          el('div', { style: { fontSize: '14px', lineHeight: '1.6', color: '#B2B4BC', maxWidth: '640px' } }, a.description)
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // BLOCK 2: STUDIO STORY
  // =========================================================================
  registerBlockType('colorvision/about-story', {
    title: 'CV About — 02 Studio Story',
    icon: 'book-alt',
    category: 'color-vision-about',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'about-sec-story' },
      eyebrow: { type: 'string', default: 'OUR STORY' },
      heading: { type: 'string', default: 'How We Started — And Why' },
      highlightStatement: { type: 'string', default: 'Color Vision was built on a simple conviction: design is not decoration. It is the bridge between a business and the people it serves.' },
      paragraphs: { type: 'string', default: "Founded in Sri Lanka, Color Vision was built on a simple conviction: design is not what something looks like in isolation. It is how clearly an idea is understood, how naturally an interface responds, and how deeply a brand resonates in the real world.\n\nWe deliberately keep our studio focused and collaborative. We partner with ambitious founders, established businesses, and engineering-driven teams to turn complex problems into distinct visual identities and high-performing digital products." },
      headingTextBefore: { type: 'string', default: 'How We Started —' },
      highlightedText: { type: 'string', default: 'And Why' },
      headingTextAfter: { type: 'string', default: '' },
      highlightStyle: { type: 'string', default: 'text-color-underline' },
      highlightColor: { type: 'string', default: '#FF5108' },
      enableUnderline: { type: 'boolean', default: true },
      underlineColor: { type: 'string', default: '#FF5108' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '02. STUDIO STORY'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Our Origin & Purpose')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el(BufferedTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { set({ eyebrow: val }); }
        }),
        el(HighlightedHeadingControl, {
          attributes: a,
          setAttributes: set,
          headingField: 'heading',
          defaultHeading: 'How We Started — And Why'
        }),
        el(BufferedTextareaControl, {
          label: 'Highlight Statement (Large Pull Quote)',
          rows: 2,
          value: a.highlightStatement,
          onChange: function (val) { set({ highlightStatement: val }); }
        }),
        el(BufferedTextareaControl, {
          label: 'Story Paragraphs (Separate paragraphs with double newlines)',
          rows: 6,
          value: a.paragraphs,
          onChange: function (val) { set({ paragraphs: val }); }
        })
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // BLOCK 3: STUDIO PHILOSOPHY
  // =========================================================================
  registerBlockType('colorvision/about-philosophy', {
    title: 'CV About — 03 Philosophy',
    icon: 'lightbulb',
    category: 'color-vision-about',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'about-sec-philosophy' },
      eyebrow: { type: 'string', default: 'OUR PHILOSOPHY' },
      heading: { type: 'string', default: 'Good design begins with good thinking.' },
      principles: { type: 'string', default: "01 | PURPOSE BEFORE PIXELS | Understand the problem before deciding what the solution should look like.\n02 | CLARITY OVER COMPLEXITY | Make ideas, interfaces and experiences easier to understand and use.\n03 | PEOPLE AT THE CENTRE | Create meaningful experiences around the needs of real people.\n04 | DETAILS MAKE THE DIFFERENCE | Thoughtful decisions at every level create stronger design outcomes." },
      headingTextBefore: { type: 'string', default: 'Good design begins with' },
      highlightedText: { type: 'string', default: 'good thinking.' },
      headingTextAfter: { type: 'string', default: '' },
      highlightStyle: { type: 'string', default: 'text-color-underline' },
      highlightColor: { type: 'string', default: '#FF5108' },
      enableUnderline: { type: 'boolean', default: true },
      underlineColor: { type: 'string', default: '#FF5108' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '03. STUDIO PHILOSOPHY'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Design Principles & Values')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el(BufferedTextControl, {
          label: 'Section Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { set({ eyebrow: val }); }
        }),
        el(HighlightedHeadingControl, {
          attributes: a,
          setAttributes: set,
          headingField: 'heading',
          defaultHeading: 'Good design begins with good thinking.'
        }),
        el(BufferedTextareaControl, {
          label: 'Principles (Format: Number | Title | Description — one per line)',
          rows: 5,
          value: a.principles,
          onChange: function (val) { set({ principles: val }); }
        })
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // BLOCK 4: FOUNDER PROFILE
  // =========================================================================
  registerBlockType('colorvision/about-founder', {
    title: 'CV About — 04 Founder Profile',
    icon: 'admin-users',
    category: 'color-vision-about',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'about-sec-founder' },
      eyebrow: { type: 'string', default: 'THE PERSON BEHIND COLOR VISION' },
      name: { type: 'string', default: 'Dilshan Udawatta' },
      role: { type: 'string', default: 'Founder & Creative Director' },
      location: { type: 'string', default: 'Colombo, Sri Lanka' },
      bio: { type: 'string', default: 'Dilshan Udawatta is a designer, creative strategist, and the founder of Color Vision. With over a decade of hands-on experience across digital design, brand development, and interface architecture, he has partnered with ambitious founders, emerging technology startups, and established enterprises across Sri Lanka, Australia, Singapore, and the United Kingdom.' },
      portraitUrl: { type: 'string', default: '/founder/dilshan-udawatta.webp' },
      portraitAlt: { type: 'string', default: 'Dilshan Udawatta — Founder and Creative Director of Color Vision' },
      linkedinUrl: { type: 'string', default: 'https://linkedin.com/in/dilshan-udawatta' },
      behanceUrl: { type: 'string', default: 'https://behance.net/dilshanu' },
      whatsappUrl: { type: 'string', default: 'https://wa.me/94761428445' },
      facebookUrl: { type: 'string', default: '' },
      instagramUrl: { type: 'string', default: 'https://instagram.com/dilshan_udawatta' },
      dribbbleUrl: { type: 'string', default: 'https://dribbble.com/dilshanu' },
      websiteUrl: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '04. FOUNDER PROFILE'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Dilshan Udawatta Profile & Social Links')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' } },
          el(BufferedTextControl, {
            label: 'Founder Name',
            value: a.name,
            onChange: function (val) { set({ name: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Role / Title',
            value: a.role,
            onChange: function (val) { set({ role: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Studio Location',
            value: a.location,
            onChange: function (val) { set({ location: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Portrait Image URL (Media Library or WebP)',
            value: a.portraitUrl,
            onChange: function (val) { set({ portraitUrl: val }); }
          })
        ),
        el(BufferedTextareaControl, {
          label: 'Founder Biography (HTML or Text)',
          rows: 5,
          value: a.bio,
          onChange: function (val) { set({ bio: val }); }
        }),
        // Social Links Section
        el('div', {
          style: {
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            padding: '16px',
            marginTop: '8px'
          }
        },
          el('div', { style: { fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#20242B', marginBottom: '12px' } }, 'Founder Social & Personal Links (Display only when populated)'),
          el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' } },
            el(BufferedTextControl, {
              label: 'LinkedIn URL',
              value: a.linkedinUrl,
              onChange: function (val) { set({ linkedinUrl: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Behance URL',
              value: a.behanceUrl,
              onChange: function (val) { set({ behanceUrl: val }); }
            }),
            el(BufferedTextControl, {
              label: 'WhatsApp URL',
              value: a.whatsappUrl,
              onChange: function (val) { set({ whatsappUrl: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Instagram URL',
              value: a.instagramUrl,
              onChange: function (val) { set({ instagramUrl: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Dribbble URL',
              value: a.dribbbleUrl,
              onChange: function (val) { set({ dribbbleUrl: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Facebook URL (Optional)',
              value: a.facebookUrl,
              onChange: function (val) { set({ facebookUrl: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Personal Website URL (Optional)',
              value: a.websiteUrl,
              onChange: function (val) { set({ websiteUrl: val }); }
            })
          )
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // BLOCK 5: FOUNDER PHILOSOPHY QUOTE
  // =========================================================================
  registerBlockType('colorvision/about-quote', {
    title: 'CV About — 05 Founder Philosophy Quote',
    icon: 'format-quote',
    category: 'color-vision-about',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'about-sec-quote' },
      quoteLine1: { type: 'string', default: 'Good design is not about' },
      quoteHighlight: { type: 'string', default: 'decorating an idea.' },
      quoteLine2: { type: 'string', default: "It's about making it unmistakably clear." },
      supportingText: { type: 'string', default: 'Every pixel, word, and interaction either creates clarity or causes confusion. We deliberately choose clarity.' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '05. FOUNDER PHILOSOPHY QUOTE'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Editorial Philosophy Statement')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' } },
          el(BufferedTextControl, {
            label: 'Quote Line 1',
            value: a.quoteLine1,
            onChange: function (val) { set({ quoteLine1: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Quote Highlight (Orange)',
            value: a.quoteHighlight,
            onChange: function (val) { set({ quoteHighlight: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Quote Line 2',
            value: a.quoteLine2,
            onChange: function (val) { set({ quoteLine2: val }); }
          })
        ),
        el(BufferedTextareaControl, {
          label: 'Philosophy Supporting Text',
          rows: 3,
          value: a.supportingText,
          onChange: function (val) { set({ supportingText: val }); }
        })
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // BLOCK 6: ABOUT CLOSING CTA
  // =========================================================================
  registerBlockType('colorvision/about-cta', {
    title: 'CV About — 06 Studio Call to Action',
    icon: 'megaphone',
    category: 'color-vision-about',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'about-sec-cta' },
      eyebrow: { type: 'string', default: "LET'S BUILD SOMETHING" },
      heading: { type: 'string', default: 'Have an idea in mind?' },
      description: { type: 'string', default: "We'd love to hear what you're working on and explore how we can help." },
      primaryCtaLabel: { type: 'string', default: 'START A CONVERSATION' },
      primaryCtaUrl: { type: 'string', default: '/contact' },
      secondaryCtaLabel: { type: 'string', default: 'VIEW OUR WORK' },
      secondaryCtaUrl: { type: 'string', default: '/#work' },
      headingTextBefore: { type: 'string', default: 'Have an idea' },
      highlightedText: { type: 'string', default: 'in mind?' },
      headingTextAfter: { type: 'string', default: '' },
      highlightStyle: { type: 'string', default: 'text-color-underline' },
      highlightColor: { type: 'string', default: '#FF5108' },
      enableUnderline: { type: 'boolean', default: true },
      underlineColor: { type: 'string', default: '#FF5108' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '06. CLOSING CTA'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Collaboration Call to Action')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el(BufferedTextControl, {
          label: 'Eyebrow',
          value: a.eyebrow,
          onChange: function (val) { set({ eyebrow: val }); }
        }),
        el(HighlightedHeadingControl, {
          attributes: a,
          setAttributes: set,
          headingField: 'heading',
          defaultHeading: 'Have an idea in mind?'
        }),
        el(BufferedTextareaControl, {
          label: 'Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { set({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' } },
          el('div', null,
            el(BufferedTextControl, {
              label: 'Primary CTA Label',
              value: a.primaryCtaLabel,
              onChange: function (val) { set({ primaryCtaLabel: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Primary CTA Link',
              value: a.primaryCtaUrl,
              onChange: function (val) { set({ primaryCtaUrl: val }); }
            })
          ),
          el('div', null,
            el(BufferedTextControl, {
              label: 'Secondary CTA Label',
              value: a.secondaryCtaLabel,
              onChange: function (val) { set({ secondaryCtaLabel: val }); }
            }),
            el(BufferedTextControl, {
              label: 'Secondary CTA Link',
              value: a.secondaryCtaUrl,
              onChange: function (val) { set({ secondaryCtaUrl: val }); }
            })
          )
        )
      );
    },
    save: function () { return null; }
  });

})(window.wp);
