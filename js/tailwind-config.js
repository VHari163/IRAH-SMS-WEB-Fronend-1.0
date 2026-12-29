globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'primary': '#3157D5',
        'on-primary': '#FFFFFF',
        'primary-hover': '#2C53D1',
        'primary-surface': '#EFEFFF',
        'on-primary-surface': '#002682',
        'sidebar': '#14213D',
        'on-sidebar': '#FFFFFF',
        'sidebar-hover': '#23304D',
        'sidebar-active': '#3157D5',
        'sidebar-muted': '#9EABCE',
        'background': '#F5F7FB',
        'surface': '#FFFFFF',
        'surface-subtle': '#F5F7FB',
        'on-surface': '#172033',
        'on-surface-variant': '#687386',
        'border': '#E5E9F0',
        'border-strong': '#BDC6E0',
        'teal': '#159A9C',
        'on-teal': '#002020',
        'teal-surface': '#F1FFFE',
        'on-teal-surface': '#004F51',
        'success': '#16865C',
        'on-success': '#FFFFFF',
        'success-surface': '#E8F7F1',
        'on-success-surface': '#003824',
        'warning': '#D98B19',
        'on-warning': '#2B1700',
        'warning-surface': '#FFEEDF',
        'on-warning-surface': '#482A00',
        'danger': '#D94848',
        'on-danger': '#101010',
        'danger-surface': '#FFEDEB',
        'on-danger-surface': '#68000D'
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '8px',
        'md': '10px',
        'lg': '12px',
        'xl': '16px',
        'full': '9999px'
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '40px',
        'page-margin': '24px',
        'mobile-margin': '16px'
      },
      fontFamily: {
        'headline': ['"Inter"', 'sans-serif'],
        'title': ['"Inter"', 'sans-serif'],
        'body': ['"Inter"', 'sans-serif'],
        'label': ['"Inter"', 'sans-serif']
      },
      fontSize: {
        'headline-lg': ['28px', { lineHeight: '34px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'headline-lg-mobile': ['22px', { lineHeight: '28px', letterSpacing: '-0.3px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '30px', letterSpacing: '-0.3px', fontWeight: '600' }],
        'headline-md-mobile': ['20px', { lineHeight: '26px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'title-lg': ['20px', { lineHeight: '26px', letterSpacing: '-0.2px', fontWeight: '600' }],
        'title-md': ['18px', { lineHeight: '24px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'card-title': ['16px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '600' }],
        'title-sm': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '600' }],
        'body-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '500' }],
        'label-md': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '500' }]
      }
    }
  }
};
