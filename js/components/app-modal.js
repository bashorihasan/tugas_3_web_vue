Vue.component('app-modal', {
    template: '#tpl-app-modal',
    props: {
        show: {
            type: Boolean,
            default: false
        },
        title: {
            type: String,
            default: 'Modal'
        },
        confirmText: {
            type: String,
            default: 'Konfirmasi'
        },
        cancelText: {
            type: String,
            default: 'Batal'
        }
    },
    methods: {
        close() {
            this.$emit('close');
        },
        confirm() {
            this.$emit('confirm');
        }
    }
});
