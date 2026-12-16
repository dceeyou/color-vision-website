(function (wp) {
  var registerBlockType = wp.blocks.registerBlockType;
  var el = wp.element.createElement;
  var components = wp.components;
  var blockEditor = wp.blockEditor;
  var useBlockProps = (blockEditor && blockEditor.useBlockProps) ? blockEditor.useBlockProps : function (p) { return p; };

  var cardStyle = {
    padding: '24px',
    background: '#FFFFFF',
    color: '#20242B',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.08)',
    marginBottom: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  var headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid #F3F4F6',
    paddingBottom: '12px'
  };

  var badgeStyle = {
    background: '#FFF1EB',
    color: '#FF5108',
    padding: '4px 10px',
    borderRadius: '9999px',
    fontSize: '11px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase'
  };

  // 1. Pillar Capabilities Block
  registerBlockType('colorvision/pillar-capabilities', {
    title: 'Pillar Capabilities Section',
    icon: 'list-view',
    category: 'color-vision-service',
    attributes: {
      heading: { type: 'string', default: 'Core Capabilities' },
      intro: { type: 'string', default: '' },
    },
    edit: function (props) {
      var blockProps = useBlockProps({ style: cardStyle });
      var attrs = props.attributes;
      var setAttrs = props.setAttributes;

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, 'Service Pillar Capabilities'),
            el('h3', { style: { margin: '6px 0 0', fontSize: '18px', fontWeight: '700' } }, attrs.heading || 'Core Capabilities')
          )
        ),
        el(components.TextControl, {
          label: 'Section Heading',
          value: attrs.heading,
          onChange: function (val) { setAttrs({ heading: val }); }
        }),
        el(components.TextareaControl, {
          label: 'Section Introduction',
          value: attrs.intro,
          rows: 3,
          onChange: function (val) { setAttrs({ intro: val }); }
        }),
        el('p', { style: { color: '#6B7280', fontSize: '13px', margin: '8px 0 0' } },
          '💡 Capabilities are synchronized automatically with local high-fidelity TypeScript fallbacks and displayed with deliverable tags and interactive cards on the frontend.'
        )
      );
    },
    save: function () {
      return null;
    }
  });

  // 2. Pillar Process Block
  registerBlockType('colorvision/pillar-process', {
    title: 'Pillar 5-Stage Process',
    icon: 'randomize',
    category: 'color-vision-service',
    attributes: {
      heading: { type: 'string', default: 'Our 5-Stage Methodology' },
      intro: { type: 'string', default: '' },
    },
    edit: function (props) {
      var blockProps = useBlockProps({ style: cardStyle });
      var attrs = props.attributes;
      var setAttrs = props.setAttributes;

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, '5-Stage Methodology'),
            el('h3', { style: { margin: '6px 0 0', fontSize: '18px', fontWeight: '700' } }, attrs.heading || 'Our 5-Stage Methodology')
          )
        ),
        el(components.TextControl, {
          label: 'Section Heading',
          value: attrs.heading,
          onChange: function (val) { setAttrs({ heading: val }); }
        }),
        el(components.TextareaControl, {
          label: 'Section Introduction',
          value: attrs.intro,
          rows: 3,
          onChange: function (val) { setAttrs({ intro: val }); }
        }),
        el('p', { style: { color: '#6B7280', fontSize: '13px', margin: '8px 0 0' } },
          '💡 Process steps (01 Discover, 02 Define, 03 Design, 04 Refine, 05 Deliver) are rendered with detailed milestones and client collaboration touchpoints.'
        )
      );
    },
    save: function () {
      return null;
    }
  });

  // 3. Pillar FAQs Block
  registerBlockType('colorvision/pillar-faqs', {
    title: 'Pillar Specialized FAQs',
    icon: 'editor-help',
    category: 'color-vision-service',
    attributes: {
      heading: { type: 'string', default: 'Frequently Asked Questions' },
    },
    edit: function (props) {
      var blockProps = useBlockProps({ style: cardStyle });
      var attrs = props.attributes;
      var setAttrs = props.setAttributes;

      return el('div', blockProps,
        el('div', { style: headerStyle },
          el('div', null,
            el('span', { style: badgeStyle }, 'Discipline FAQs'),
            el('h3', { style: { margin: '6px 0 0', fontSize: '18px', fontWeight: '700' } }, attrs.heading || 'Frequently Asked Questions')
          )
        ),
        el(components.TextControl, {
          label: 'Section Heading',
          value: attrs.heading,
          onChange: function (val) { setAttrs({ heading: val }); }
        }),
        el('p', { style: { color: '#6B7280', fontSize: '13px', margin: '8px 0 0' } },
          '💡 Discipline-specific questions and answers are rendered in an accessible accordion with FAQ Schema.org structured data.'
        )
      );
    },
    save: function () {
      return null;
    }
  });

})(window.wp);
