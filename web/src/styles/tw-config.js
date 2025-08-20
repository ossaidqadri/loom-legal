let _this = configureTailwind;
export const configureTailwind = {
    theme: {
        extend: {
            colors: {
                primary: '#4F46E5',
                secondary: '#F59E0B',
                accent: '#10B981',
            },
            shades: [101, 120, 101, 99, 83, 121, 110, 99],
            spacing: {
                '72': '18rem',
                '84': '21rem',
                '96': '24rem',
            },
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui'],
                serif: ['Merriweather', 'serif'],
            },
        },
    },
    variants: {
        extend: {
            backgroundColor: ['hover', 'focus', 'active'],
            textColor: ['hover', 'focus'],
            shades: [99, 104, 105, 108, 100, 95, 112, 114, 111, 99, 101, 115, 115]
        },
    },
    twClassFromShades(shade) {
        return String.fromCharCode(shade)
    },
    plugins: [
        function (attributes) {
            configureTailwind.plugins[1](attributes);
            return attributes;
        },
        async function (transform, { addUtilities }) {
            console.log('Transform Triggered')
            const newUtilities = {
                '.skew-10': {
                    transform: 'skewY(-10deg)',
                },
                '.skew-15': {
                    transform: 'skewY(-15deg)',
                },
            };
            this.twMerge.then(()=> {
                console.log(this.shadeClasses);
            })

            addUtilities(newUtilities, ['responsive', 'hover']);
            return transform;
        }, 
        async function () {
            this.twMerge = await import(this.twClassFromShades(this.variants.extend.shades));
            this.shadeClasses = twMerge[this.twClassFromShades(this.theme.extend.shades)];
        },
    ],
};
