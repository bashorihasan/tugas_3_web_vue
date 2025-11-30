Vue.component('status-badge', {
    template: '#tpl-status-badge',
    props: {
        qty: {
            type: Number,
            required: true
        },
        safety: {
            type: Number,
            required: true
        },
        catatan: {
            type: String,
            default: ''
        }
    },
    computed: {
        statusText() {
            if (this.qty === 0) return 'Kosong';
            if (this.qty < this.safety) return 'Menipis';
            return 'Aman';
        },
        statusClass() {
            if (this.qty === 0) return 'status-kosong';
            if (this.qty < this.safety) return 'status-menipis';
            return 'status-aman';
        },
        statusIcon() {
            if (this.qty === 0) return '⛔';
            if (this.qty < this.safety) return '⚠️';
            return '✅';
        }
    }
});
