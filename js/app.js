const app = new Vue({
    el: '#app',
    data: {
        currentTab: 'stok',
        isDataLoaded: false,
        loadError: null
    },
    methods: {
        setTab(tabName) {
            this.currentTab = tabName;
        },
        
        async loadInitialData() {
            try {
                await ApiService.loadData();
                this.isDataLoaded = true;
            } catch (error) {
                this.loadError = 'Gagal memuat data. Pastikan file dataBahanAjar.json tersedia.';
                console.error('Error loading data:', error);
            }
        }
    },
    mounted() {
        this.loadInitialData();
    }
});
