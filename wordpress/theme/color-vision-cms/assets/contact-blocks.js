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
        type: props.type || 'text',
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
        placeholder: 'e.g. Have an idea?',
        onChange: function (val) { updateHighlight(val, highlightedText, textAfter); }
      }),
      el(BufferedTextControl, {
        label: '2. Highlighted Text / Phrase',
        value: highlightedText,
        placeholder: "e.g. Let's make it matter.",
        onChange: function (val) { updateHighlight(textBefore, val, textAfter); }
      }),
      el(BufferedTextControl, {
        label: '3. Text After Highlight (Optional)',
        value: textAfter,
        placeholder: 'e.g. together.',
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
  // BLOCK 1: CONTACT HERO
  // =========================================================================
  registerBlockType('colorvision/contact-hero', {
    title: 'CV Contact — 01 Introduction & Hero',
    icon: 'welcome-view-site',
    category: 'color-vision-contact',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'contact-sec-hero' },
      eyebrow: { type: 'string', default: 'START A CONVERSATION / CONTACT' },
      headingLine1: { type: 'string', default: 'Have an idea?' },
      headingLine2: { type: 'string', default: "Let's make it matter." },
      description: { type: 'string', default: "Tell us about your project, the challenge you're facing or the experience you want to create. Let's start with a conversation and explore what's possible." },
      headingTextBefore: { type: 'string', default: 'Have an idea?' },
      highlightedText: { type: 'string', default: "Let's make it matter." },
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
            el('span', { style: badgeStyle }, '01. CONTACT HERO & INTRO'),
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
          setAttributes: set,
          headingField: 'headingLine1',
          defaultHeading: 'Have an idea?'
        }),
        el(BufferedTextareaControl, {
          label: 'Hero Supporting Description',
          rows: 3,
          value: a.description,
          onChange: function (val) { set({ description: val }); }
        }),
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
  // BLOCK 2: CONTACT CHANNELS & SOCIALS
  // =========================================================================
  registerBlockType('colorvision/contact-channels', {
    title: 'CV Contact — 02 Direct Channels & Social Links',
    icon: 'share-alt',
    category: 'color-vision-contact',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'contact-sec-channels' },
      heading: { type: 'string', default: 'Prefer a direct conversation?' },
      primaryEmail: { type: 'string', default: 'info@colorvision.lk' },
      secondaryEmail: { type: 'string', default: '' },
      phone: { type: 'string', default: '+94 76 142 8445' },
      whatsappNumber: { type: 'string', default: '+94 76 142 8445' },
      whatsappUrl: { type: 'string', default: 'https://wa.me/94761428445' },
      location: { type: 'string', default: 'Colombo, Sri Lanka' },
      businessHours: { type: 'string', default: 'Mon – Fri: 9:00 AM – 6:00 PM (GMT+5:30)' },
      linkedinUrl: { type: 'string', default: 'https://linkedin.com/company/colorvision' },
      behanceUrl: { type: 'string', default: 'https://behance.net/colorvision' },
      facebookUrl: { type: 'string', default: '' },
      instagramUrl: { type: 'string', default: 'https://instagram.com/colorvision' },
      dribbbleUrl: { type: 'string', default: 'https://dribbble.com/colorvision' },
      websiteUrl: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '02. DIRECT CHANNELS & SOCIALS'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Contact Details & Studio Information')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el(BufferedTextControl, {
          label: 'Section Heading',
          value: a.heading,
          onChange: function (val) { set({ heading: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' } },
          el(BufferedTextControl, {
            label: 'Primary Contact Email (Required)',
            type: 'email',
            value: a.primaryEmail,
            onChange: function (val) { set({ primaryEmail: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Secondary Email (Optional)',
            type: 'email',
            value: a.secondaryEmail,
            placeholder: 'e.g. dilshan@colorvision.lk',
            onChange: function (val) { set({ secondaryEmail: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Primary Phone Number',
            value: a.phone,
            onChange: function (val) { set({ phone: val }); }
          }),
          el(BufferedTextControl, {
            label: 'WhatsApp Direct Link URL',
            value: a.whatsappUrl,
            placeholder: 'https://wa.me/...',
            onChange: function (val) { set({ whatsappUrl: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Studio Location',
            value: a.location,
            onChange: function (val) { set({ location: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Business Hours (Optional)',
            value: a.businessHours,
            placeholder: 'e.g. Mon – Fri: 9am – 6pm',
            onChange: function (val) { set({ businessHours: val }); }
          })
        ),
        // Social & Communication Links Section
        el('div', {
          style: {
            background: '#F9FAFB',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            padding: '16px',
            marginTop: '10px'
          }
        },
          el('div', { style: { fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#20242B', marginBottom: '12px' } }, 'Social & Communication Links (Display only when populated)'),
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
              label: 'Website / Other (Optional)',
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
  // BLOCK 3: CONTACT FORM SETTINGS
  // =========================================================================
  registerBlockType('colorvision/contact-form', {
    title: 'CV Contact — 03 Project Inquiry Form',
    icon: 'feedback',
    category: 'color-vision-contact',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'contact-sec-form' },
      heading: { type: 'string', default: 'Tell us about your project.' },
      description: { type: 'string', default: "Share a few details about what you're working on. The more we understand your goals, the better we can understand how to help." },
      nameLabel: { type: 'string', default: 'Your Full Name' },
      emailLabel: { type: 'string', default: 'Email Address' },
      companyLabel: { type: 'string', default: 'Company / Brand Name (Optional)' },
      serviceLabel: { type: 'string', default: 'What services do you need?' },
      serviceOptions: { type: 'string', default: "Brand Identity Design\nUI/UX Design\nDigital Product Design\nWeb Design\nDesign Systems\nVisual Communication\nSomething Else" },
      budgetLabel: { type: 'string', default: 'Project Budget Range' },
      budgetOptions: { type: 'string', default: "< $5,000\n$5,000 – $10,000\n$10,000 – $25,000\n$25,000+\nFlexible / Undisclosed" },
      detailsLabel: { type: 'string', default: 'Tell us about your project' },
      submitButtonLabel: { type: 'string', default: 'Send Project Inquiry' },
      successMessage: { type: 'string', default: 'Thank you. Your inquiry has been received. We will review your project and get back to you soon.' },
      errorMessage: { type: 'string', default: 'Something went wrong sending your inquiry. Please reach out to us directly via email or WhatsApp.' },
      recipientEmail: { type: 'string', default: '' }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '03. INQUIRY FORM SETTINGS'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'Form Labels, Options & Feedback')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el(BufferedTextControl, {
          label: 'Form Heading',
          value: a.heading,
          onChange: function (val) { set({ heading: val }); }
        }),
        el(BufferedTextareaControl, {
          label: 'Form Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { set({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' } },
          el(BufferedTextControl, {
            label: 'Submit Button Label',
            value: a.submitButtonLabel,
            onChange: function (val) { set({ submitButtonLabel: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Notification Recipient Email (Optional Override)',
            type: 'email',
            value: a.recipientEmail,
            placeholder: 'info@colorvision.lk (Default)',
            onChange: function (val) { set({ recipientEmail: val }); }
          })
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' } },
          el(BufferedTextareaControl, {
            label: 'Service Options (One per line)',
            rows: 5,
            value: a.serviceOptions,
            onChange: function (val) { set({ serviceOptions: val }); }
          }),
          el(BufferedTextareaControl, {
            label: 'Budget Options (One per line)',
            rows: 5,
            value: a.budgetOptions,
            onChange: function (val) { set({ budgetOptions: val }); }
          })
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' } },
          el(BufferedTextareaControl, {
            label: 'Success Message (Shown upon valid submission)',
            rows: 2,
            value: a.successMessage,
            onChange: function (val) { set({ successMessage: val }); }
          }),
          el(BufferedTextareaControl, {
            label: 'Error Message (Shown if network or server fails)',
            rows: 2,
            value: a.errorMessage,
            onChange: function (val) { set({ errorMessage: val }); }
          })
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // BLOCK 4: WORKFLOW & WHAT HAPPENS NEXT
  // =========================================================================
  registerBlockType('colorvision/contact-workflow', {
    title: 'CV Contact — 04 What Happens Next',
    icon: 'editor-ol',
    category: 'color-vision-contact',
    attributes: {
      isEnabled: { type: 'boolean', default: true },
      id: { type: 'string', default: 'contact-sec-workflow' },
      heading: { type: 'string', default: 'What happens next?' },
      expectedResponseTime: { type: 'string', default: 'Within 24–48 business hours' },
      steps: { type: 'string', default: "01 | Share your idea | Tell us about your business, goals and project requirements.\n02 | Initial review | We'll review the information you provide to understand the project.\n03 | Start a conversation | If the project is a suitable fit, we'll discuss the next steps." }
    },
    edit: function (props) {
      var a = props.attributes;
      var set = props.setAttributes;
      var blockProps = useBlockProps({ style: a.isEnabled ? cardStyle : disabledCardStyle });

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '04. ENGAGEMENT WORKFLOW'),
            el('h3', { style: { margin: '4px 0 0', fontSize: '17px', fontWeight: '700' } }, 'What Happens Next')
          ),
          el('span', { style: statusBadgeStyle(a.isEnabled) }, a.isEnabled ? 'Active' : 'Disabled')
        ),
        el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' } },
          el(BufferedTextControl, {
            label: 'Section Heading',
            value: a.heading,
            onChange: function (val) { set({ heading: val }); }
          }),
          el(BufferedTextControl, {
            label: 'Expected Response Time',
            value: a.expectedResponseTime,
            onChange: function (val) { set({ expectedResponseTime: val }); }
          })
        ),
        el(BufferedTextareaControl, {
          label: 'Workflow Steps (Format: Number | Title | Description — one per line)',
          rows: 4,
          value: a.steps,
          onChange: function (val) { set({ steps: val }); }
        })
      );
    },
    save: function () { return null; }
  });

})(window.wp);
