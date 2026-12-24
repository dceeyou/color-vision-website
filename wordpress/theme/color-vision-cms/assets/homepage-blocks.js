(function (wp) {
  var cvAdminBase = (typeof window !== 'undefined' && window.cvHomeBlocksConfig && window.cvHomeBlocksConfig.adminUrl) || '/wp-admin/';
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
    color: '#FF5108',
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

  var manageLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '12px',
    padding: '8px 14px',
    borderRadius: '6px',
    background: '#FFF0E9',
    color: '#FF5108',
    textDecoration: 'none',
    fontSize: '12.5px',
    fontWeight: '600',
    letterSpacing: '0.02em',
    border: '1px solid rgba(255, 81, 8, 0.2)'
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
    padding: '9px 12px',
    background: '#FFFFFF',
    color: '#20242B',
    border: '1px solid #E5E7EB',
    borderRadius: '6px',
    fontSize: '13.5px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxSizing: 'border-box',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  var textareaStyle = {
    width: '100%',
    padding: '10px 12px',
    background: '#FFFFFF',
    color: '#20242B',
    border: '1px solid #E5E7EB',
    borderRadius: '6px',
    fontSize: '13.5px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    boxSizing: 'border-box',
    outline: 'none',
    resize: 'vertical',
    transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  // =========================================================================
  // STABLE INPUT CONTROLS (Zero Cursor Jumping & Stable Local State)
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

    return el('div', { style: { marginBottom: props.noMargin ? '0' : '14px' } },
      props.label && el('label', { style: inputLabelStyle }, props.label),
      el('input', {
        ref: inputRef,
        type: props.type || 'text',
        value: localVal,
        onChange: handleChange,
        placeholder: props.placeholder || '',
        style: props.style || inputStyle,
        onFocus: function (e) {
          e.target.style.borderColor = '#FF5108';
          e.target.style.boxShadow = '0 0 0 3px rgba(255, 81, 8, 0.12)';
        },
        onBlur: function (e) {
          e.target.style.borderColor = '#E5E7EB';
          e.target.style.boxShadow = 'none';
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

    return el('div', { style: { marginBottom: props.noMargin ? '0' : '14px' } },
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
          e.target.style.boxShadow = '0 0 0 3px rgba(255, 81, 8, 0.12)';
        },
        onBlur: function (e) {
          e.target.style.borderColor = '#E5E7EB';
          e.target.style.boxShadow = 'none';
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
        el('h3', { style: { margin: '4px 0 0 0', fontSize: '18px', color: '#20242B', fontWeight: '700' } }, title)
      ),
      el('span', { style: statusBadgeStyle(isEnabled) }, isEnabled ? '● Active on Site' : '○ Disabled / Hidden')
    );
  }

  // =========================================================================
  // REUSABLE HIGHLIGHTED HEADING ATTRIBUTES & COMPONENT
  // =========================================================================
  function getHighlightAttributes(defaultBefore, defaultHighlight, defaultAfter, defaultStyle) {
    return {
      headingTextBefore: { type: 'string', default: defaultBefore || '' },
      highlightedText: { type: 'string', default: defaultHighlight || '' },
      headingTextAfter: { type: 'string', default: defaultAfter || '' },
      highlightStyle: { type: 'string', default: defaultStyle || 'text-color-underline' },
      highlightColor: { type: 'string', default: '#FF5108' },
      enableUnderline: { type: 'boolean', default: true },
      underlineColor: { type: 'string', default: '#FF5108' }
    };
  }

  function mergeAttrs(base, highlightAttrs) {
    var res = {};
    for (var k in base) { res[k] = base[k]; }
    for (var h in highlightAttrs) { res[h] = highlightAttrs[h]; }
    return res;
  }

  function HighlightedHeadingControl(props) {
    var a = props.attributes;
    var setAttributes = props.setAttributes;
    var headingLabel = props.label || 'Section Heading';

    var textBefore = a.headingTextBefore !== undefined ? a.headingTextBefore : (a.heading || '');
    var highlightedText = a.highlightedText !== undefined ? a.highlightedText : '';
    var textAfter = a.headingTextAfter !== undefined ? a.headingTextAfter : '';
    var highlightStyle = a.highlightStyle || 'text-color-underline';
    var highlightColor = a.highlightColor || '#FF5108';
    var enableUnderline = a.enableUnderline !== false;
    var underlineColor = a.underlineColor || '#FF5108';

    var hasHighlight = Boolean(highlightedText && highlightedText.trim().length > 0);

    function updateCombinedHeading(newBefore, newHigh, newAfter) {
      var combined = [newBefore, newHigh, newAfter].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      setAttributes({
        headingTextBefore: newBefore,
        highlightedText: newHigh,
        headingTextAfter: newAfter,
        heading: combined || a.heading
      });
    }

    var selectStyle = {
      width: '100%',
      padding: '8px 12px',
      background: '#FFFFFF',
      color: '#20242B',
      border: '1px solid #E5E7EB',
      borderRadius: '6px',
      fontSize: '13px',
      boxSizing: 'border-box',
      outline: 'none',
      cursor: 'pointer'
    };

    var colorInputStyle = {
      width: '38px',
      height: '38px',
      padding: '0',
      border: '1px solid #E5E7EB',
      borderRadius: '6px',
      cursor: 'pointer',
      background: '#FFFFFF',
      boxSizing: 'border-box',
      flexShrink: 0
    };

    return el('div', {
      style: {
        background: '#FAFAFB',
        border: '1px solid #E5E7EB',
        borderRadius: '10px',
        padding: '16px',
        marginBottom: '16px'
      }
    },
      // Header
      el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' } },
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
          el('span', {
            style: {
              background: '#FFF0E9',
              color: '#FF5108',
              fontSize: '11px',
              fontWeight: '700',
              padding: '3px 8px',
              borderRadius: '4px',
              letterSpacing: '0.06em',
              textTransform: 'uppercase'
            }
          }, 'Highlighted Heading System'),
          el('span', { style: { fontSize: '13px', fontWeight: '600', color: '#20242B' } }, headingLabel)
        ),
        el('span', {
          style: {
            fontSize: '11.5px',
            color: hasHighlight ? '#16A34A' : '#737B87',
            fontWeight: '600'
          }
        }, hasHighlight ? '✦ Highlight Active' : '○ Standard Plain Heading')
      ),

      // 3 Heading text inputs
      el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px', marginBottom: '10px', alignItems: 'start' } },
        el(StableTextControl, {
          label: '1. Text Before',
          value: textBefore,
          placeholder: 'e.g. We turn ideas into clear,',
          noMargin: true,
          onChange: function (val) {
            updateCombinedHeading(val, highlightedText, textAfter);
          }
        }),
        el('div', { style: { borderLeft: '3px solid #FF5108', paddingLeft: '8px' } },
          el(StableTextControl, {
            label: '2. Highlighted Text',
            value: highlightedText,
            placeholder: 'e.g. meaningful',
            noMargin: true,
            onChange: function (val) {
              updateCombinedHeading(textBefore, val, textAfter);
            }
          })
        ),
        el(StableTextControl, {
          label: '3. Text After',
          value: textAfter,
          placeholder: 'e.g. experiences.',
          noMargin: true,
          onChange: function (val) {
            updateCombinedHeading(textBefore, highlightedText, val);
          }
        })
      ),

      // Styling Controls (Appearance, Colors, Underline)
      el('div', {
        style: {
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '12px',
          marginTop: '12px',
          paddingTop: '12px',
          borderTop: '1px solid #E5E7EB',
          alignItems: 'flex-end'
        }
      },
        // Style option selector
        el('div', null,
          el('label', { style: inputLabelStyle }, 'Highlight Appearance'),
          el('select', {
            value: highlightStyle,
            style: selectStyle,
            onChange: function (e) {
              var nextStyle = e.target.value;
              setAttributes({
                highlightStyle: nextStyle,
                enableUnderline: nextStyle === 'text-color-underline'
              });
            }
          },
            el('option', { value: 'text-color-underline' }, 'Text Colour + Underline (Reference)'),
            el('option', { value: 'text-color' }, 'Text Colour Only'),
            el('option', { value: 'italic-emphasis' }, 'Italic Emphasis (Instrument Serif)'),
            el('option', { value: 'accent-background' }, 'Accent Background Pill')
          )
        ),

        // Highlight text colour
        el('div', null,
          el('label', { style: inputLabelStyle }, 'Highlight Colour'),
          el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
            el('input', {
              type: 'color',
              value: highlightColor,
              style: colorInputStyle,
              onChange: function (e) {
                setAttributes({ highlightColor: e.target.value });
              }
            }),
            el('div', { style: { flex: 1 } },
              el(StableTextControl, {
                value: highlightColor,
                noMargin: true,
                onChange: function (val) {
                  setAttributes({ highlightColor: val });
                }
              })
            )
          )
        ),

        // Underline colour (visible when underline is active)
        highlightStyle === 'text-color-underline' && el('div', null,
          el('label', { style: inputLabelStyle }, 'Underline Colour'),
          el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } },
            el('input', {
              type: 'color',
              value: underlineColor,
              style: colorInputStyle,
              onChange: function (e) {
                setAttributes({ underlineColor: e.target.value });
              }
            }),
            el('div', { style: { flex: 1 } },
              el(StableTextControl, {
                value: underlineColor,
                noMargin: true,
                onChange: function (val) {
                  setAttributes({ underlineColor: val });
                }
              })
            )
          )
        )
      ),

      // Live In-Editor Dark Mode Preview (Matches Live Website Aesthetic)
      el('div', {
        style: {
          marginTop: '14px',
          background: '#08090D',
          borderRadius: '8px',
          padding: '14px 18px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }
      },
        el('div', {
          style: {
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.14em',
            color: '#777982',
            marginBottom: '8px',
            fontWeight: '600'
          }
        }, 'Live Heading Preview (Dark Theme Output)'),
        hasHighlight ? el('div', {
          style: {
            fontSize: '17px',
            fontWeight: '800',
            lineHeight: '1.25',
            color: '#F4F2ED',
            letterSpacing: '-0.02em',
            wordBreak: 'break-word'
          }
        },
          textBefore && el('span', null, textBefore, ' '),
          el('span', {
            style: {
              color: highlightColor,
              position: 'relative',
              display: 'inline-block',
              fontStyle: highlightStyle === 'italic-emphasis' ? 'italic' : 'normal',
              fontFamily: highlightStyle === 'italic-emphasis' ? "'Instrument Serif', Georgia, serif" : 'inherit',
              padding: highlightStyle === 'accent-background' ? '2px 8px' : '0',
              borderRadius: highlightStyle === 'accent-background' ? '4px' : '0',
              background: highlightStyle === 'accent-background' ? (highlightColor + '26') : 'transparent',
              border: highlightStyle === 'accent-background' ? ('1px solid ' + highlightColor + '4D') : 'none'
            }
          },
            highlightedText,
            highlightStyle === 'text-color-underline' && el('span', {
              style: {
                position: 'absolute',
                bottom: '-3px',
                left: 0,
                width: '100%',
                height: '2.5px',
                background: underlineColor,
                borderRadius: '2px',
                boxShadow: '0 0 8px ' + underlineColor
              }
            })
          ),
          textAfter && el('span', null, ' ', textAfter)
        ) : el('div', {
          style: {
            fontSize: '15px',
            fontWeight: '700',
            color: '#F4F2ED',
            lineHeight: '1.3'
          }
        },
          textBefore || a.heading || '(No heading entered — leave Highlighted Text blank for normal plain text)'
        )
      )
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
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'CREATIVE DESIGN TEAM · SRI LANKA' },
      headingLine1: { type: 'string', default: 'WE TRANSFORM' },
      headingLine2: { type: 'string', default: 'IDEAS INTO' },
      headingHighlight: { type: 'string', default: 'EXPERIENCES.' },
      description: { type: 'string', default: 'We combine creative thinking, thoughtful design and AI-powered solutions to transform ideas into meaningful digital experiences — helping businesses move forward faster.' },
      primaryCtaLabel: { type: 'string', default: 'VIEW OUR WORK →' },
      primaryCtaUrl: { type: 'string', default: '#work' },
      secondaryCtaLabel: { type: 'string', default: 'START A PROJECT →' },
      secondaryCtaUrl: { type: 'string', default: '/contact' }
    }, getHighlightAttributes('WE TRANSFORM IDEAS INTO', 'EXPERIENCES.', '')),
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
        el(HighlightedHeadingControl, {
          label: 'Hero Kinetic Headline',
          attributes: a,
          setAttributes: props.setAttributes
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' } },
          el(StableTextControl, {
            label: 'Heading Line 1',
            value: a.headingLine1,
            onChange: function (val) {
              props.setAttributes({
                headingLine1: val,
                headingTextBefore: val + '\n' + (a.headingLine2 || '')
              });
            }
          }),
          el(StableTextControl, {
            label: 'Heading Line 2',
            value: a.headingLine2,
            onChange: function (val) {
              props.setAttributes({
                headingLine2: val,
                headingTextBefore: (a.headingLine1 || '') + '\n' + val
              });
            }
          }),
          el(StableTextControl, {
            label: 'Highlight Word (Orange)',
            value: a.headingHighlight || a.highlightedText,
            onChange: function (val) {
              props.setAttributes({
                headingHighlight: val,
                highlightedText: val
              });
            }
          })
        ),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 3,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' } },
          el(StableTextControl, {
            label: 'Primary CTA Button Label',
            value: a.primaryCtaLabel,
            onChange: function (val) { props.setAttributes({ primaryCtaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'Primary CTA URL / Anchor',
            value: a.primaryCtaUrl,
            onChange: function (val) { props.setAttributes({ primaryCtaUrl: val }); }
          }),
          el(StableTextControl, {
            label: 'Secondary CTA Button Label',
            value: a.secondaryCtaLabel,
            onChange: function (val) { props.setAttributes({ secondaryCtaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'Secondary CTA Link URL',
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
    title: 'CV Home — 02 Marquee Ticker',
    description: 'Continuous smooth scrolling ticker loop with studio capabilities',
    icon: 'ellipsis',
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
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'WHAT WE DO' },
      heading: { type: 'string', default: 'Capabilities built for clarity and impact' },
      description: { type: 'string', default: 'We bring brands and digital experiences to life through thoughtful product design and distinctive visual identities. Every solution is shaped around your goals, your audience and the value you want to create.' },
      ctaLabel: { type: 'string', default: "EXPLORE ALL SERVICES" },
      ctaUrl: { type: 'string', default: '/services' }
    }, getHighlightAttributes('Capabilities built for', 'clarity and impact', '')),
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
        el(HighlightedHeadingControl, {
          label: 'Services Headline',
          attributes: a,
          setAttributes: props.setAttributes
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' } },
          el(StableTextControl, {
            label: 'CTA Button Label',
            value: a.ctaLabel,
            onChange: function (val) { props.setAttributes({ ctaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'CTA Link URL',
            value: a.ctaUrl,
            onChange: function (val) { props.setAttributes({ ctaUrl: val }); }
          })
        ),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F3F4F6' } },
          el('p', { style: { fontSize: '13px', color: '#737B87', margin: '0 0 8px 0' } },
            'This section dynamically loads the published Services records.'
          ),
          el('a', { href: cvAdminBase + 'edit.php?post_type=services', style: manageLinkStyle }, 'Manage Services in CMS →')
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
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'SELECTED WORK' },
      heading: { type: 'string', default: 'Purposeful design across brands & products' },
      description: { type: 'string', default: 'Every project starts with a different challenge. Some need a stronger identity. Some need a simpler digital experience. Others need a completely new way to communicate.' },
      ctaLabel: { type: 'string', default: 'START A PROJECT' },
      ctaUrl: { type: 'string', default: '/contact' }
    }, getHighlightAttributes('Purposeful design across', 'brands & products', '')),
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
        el(HighlightedHeadingControl, {
          label: 'Portfolio Headline',
          attributes: a,
          setAttributes: props.setAttributes
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' } },
          el(StableTextControl, {
            label: 'CTA Button Label',
            value: a.ctaLabel,
            onChange: function (val) { props.setAttributes({ ctaLabel: val }); }
          }),
          el(StableTextControl, {
            label: 'CTA Link URL',
            value: a.ctaUrl,
            onChange: function (val) { props.setAttributes({ ctaUrl: val }); }
          })
        ),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F3F4F6' } },
          el('p', { style: { fontSize: '13px', color: '#737B87', margin: '0 0 8px 0' } },
            'This section dynamically renders projects from your Projects collection. Projects set to "Coming Soon" appear with an editorial blurred lock.'
          ),
          el('a', { href: cvAdminBase + 'edit.php?post_type=projects', style: manageLinkStyle }, 'Manage Projects in CMS →')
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
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'OUR PROCESS' },
      heading: { type: 'string', default: 'A disciplined path from problem to product' },
      description: { type: 'string', default: 'From understanding the challenge to delivering the final experience, we combine strategic human thinking with intelligent tools to accelerate exploration, streamline iterations and ensure meaningful outcomes.' }
    }, getHighlightAttributes('A disciplined path from', 'problem to product', '')),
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
        el(HighlightedHeadingControl, {
          label: 'Process Headline',
          attributes: a,
          setAttributes: props.setAttributes
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F3F4F6' } },
          el('p', { style: { fontSize: '13px', color: '#737B87', margin: '0 0 8px 0' } },
            'Renders the 5 canonical steps (01 DISCOVER, 02 DEFINE, 03 DESIGN, 04 REFINE, 05 DELIVER).'
          ),
          el('a', { href: cvAdminBase + 'edit.php?post_type=process_steps', style: manageLinkStyle }, 'Manage Process Steps in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

  // =========================================================================
  // 6. ABOUT STATEMENT SECTION BLOCK (The Exact Reference Design)
  // =========================================================================
  registerBlockType('colorvision/home-about', {
    title: 'CV Home — 06 About Statement',
    description: 'Studio philosophy statement with expanding orange accent line and link to /about',
    icon: 'info',
    category: 'color-vision-homepage',
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'ABOUT COLOR VISION' },
      heading: { type: 'string', default: 'We turn ideas into clear, meaningful experiences.' },
      description: { type: 'string', default: 'At Color Vision, we believe great design comes from the right balance of human insight, creative thinking and technology. We embrace AI-powered tools and modern workflows to accelerate exploration, improve efficiency and help our clients turn ideas into meaningful outcomes.' },
      secondaryDescription: { type: 'string', default: "By combining design expertise with intelligent solutions, we reduce unnecessary complexity and give businesses more time to focus on what matters." },
      ctaLabel: { type: 'string', default: "LET'S TALK ABOUT YOUR PROJECT" },
      ctaUrl: { type: 'string', default: '/contact' }
    }, getHighlightAttributes('We turn ideas into clear,', 'meaningful', 'experiences.', 'text-color-underline')),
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
        el(HighlightedHeadingControl, {
          label: 'About Statement Headline (Reference Design)',
          attributes: a,
          setAttributes: props.setAttributes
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
        el('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' } },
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
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'CLIENT PERSPECTIVES' },
      heading: { type: 'string', default: 'What clients say about collaborating with Color Vision' },
      description: { type: 'string', default: 'Good work starts with a strong collaboration. We value clear communication, thoughtful ideas, and lasting relationships built through every project.' }
    }, getHighlightAttributes('What clients say about collaborating with', 'Color Vision', '')),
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
        el(HighlightedHeadingControl, {
          label: 'Testimonials Headline',
          attributes: a,
          setAttributes: props.setAttributes
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F3F4F6' } },
          el('p', { style: { fontSize: '13px', color: '#737B87', margin: '0 0 8px 0' } },
            'Renders published partner testimonials in an interactive carousel.'
          ),
          el('a', { href: cvAdminBase + 'edit.php?post_type=testimonials', style: manageLinkStyle }, 'Manage Testimonials in CMS →')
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
    attributes: mergeAttrs({
      isEnabled: { type: 'boolean', default: true },
      eyebrow: { type: 'string', default: 'GOOD TO KNOW / FAQ' },
      heading: { type: 'string', default: 'Frequently Asked Questions' },
      description: { type: 'string', default: 'Have questions about working with Color Vision? Find answers to some of the things clients commonly ask before starting a project.' }
    }, getHighlightAttributes('Frequently Asked', 'Questions', '')),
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
        el(HighlightedHeadingControl, {
          label: 'FAQ Headline',
          attributes: a,
          setAttributes: props.setAttributes
        }),
        el(StableTextareaControl, {
          label: 'Supporting Description',
          rows: 2,
          value: a.description,
          onChange: function (val) { props.setAttributes({ description: val }); }
        }),
        el('div', { style: { marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #F3F4F6' } },
          el('p', { style: { fontSize: '13px', color: '#737B87', margin: '0 0 8px 0' } },
            'Renders published FAQ question & answer items in an expandable accordion.'
          ),
          el('a', { href: cvAdminBase + 'edit.php?post_type=faqs', style: manageLinkStyle }, 'Manage FAQs in CMS →')
        )
      );
    },
    save: function () { return null; }
  });

})(window.wp);
