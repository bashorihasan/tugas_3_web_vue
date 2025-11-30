Vue.component('do-tracking', {
    template: '#tpl-tracking',
    data() {
        return {
            trackingList: [],
            searchQuery: '',
            searchType: 'do', // 'do' atau 'nim'
            showAddForm: false,
            showProgressForm: false,
            selectedDO: null,
            
            progressForm: {
                keterangan: ''
            }
        };
    },
    computed: {
        filteredTracking() {
            if (!this.searchQuery) {
                return this.trackingList;
            }
            
            const query = this.searchQuery.toLowerCase();
            
            return this.trackingList.filter(item => {
                if (this.searchType === 'do') {
                    return item.nomorDO.toLowerCase().includes(query);
                } else {
                    return item.nim.toLowerCase().includes(query);
                }
            });
        },
        
        nextSequence() {
            if (this.trackingList.length === 0) return 1;
            
            const sequences = this.trackingList.map(item => {
                const match = item.nomorDO.match(/DO\d{4}-(\d+)/);
                return match ? parseInt(match[1]) : 0;
            });
            
            return Math.max(...sequences) + 1;
        }
    },
    watch: {
        trackingList: {
            handler(newList) {
                const inTransit = newList.filter(item => item.status === 'Dalam Perjalanan');
                console.log('DO dalam perjalanan:', inTransit.length);
            },
            deep: true
        }
    },
    methods: {
        loadData() {
            const data = ApiService.getData();
            if (data && data.tracking) {
                this.trackingList = [...data.tracking];
            }
        },
        
        handleSearch(event) {
        },
        
        clearSearch() {
            this.searchQuery = '';
        },
        
        handleKeyboard(event) {
            if (event.key === 'Escape') {
                this.clearSearch();
            }
        },
        
        openAddForm() {
            this.showAddForm = true;
        },
        
        handleAddDO(doData) {
            const now = new Date();
            const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            
            doData.perjalanan = [{
                waktu: timeStr,
                keterangan: 'DO dibuat dan menunggu pengiriman'
            }];
            
            this.trackingList.push(doData);
            this.showAddForm = false;
        },
        
        openProgressForm(doItem) {
            this.selectedDO = doItem;
            this.showProgressForm = true;
        },
        
        addProgress() {
            if (!this.progressForm.keterangan) {
                alert('Keterangan harus diisi');
                return;
            }
            
            const now = new Date();
            const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            
            if (!this.selectedDO.perjalanan) {
                this.$set(this.selectedDO, 'perjalanan', []);
            }
            
            this.selectedDO.perjalanan.push({
                waktu: timeStr,
                keterangan: this.progressForm.keterangan
            });
            
            this.progressForm.keterangan = '';
            this.showProgressForm = false;
            this.selectedDO = null;
        },
        
        updateStatus(doItem, newStatus) {
            doItem.status = newStatus;
            
            const now = new Date();
            const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
            
            if (!doItem.perjalanan) {
                this.$set(doItem, 'perjalanan', []);
            }
            
            doItem.perjalanan.push({
                waktu: timeStr,
                keterangan: `Status diubah menjadi: ${newStatus}`
            });
        },
        
        getStatusClass(status) {
            if (status === 'Pending') return 'status-pending';
            if (status === 'Dalam Perjalanan') return 'status-transit';
            if (status === 'Selesai') return 'status-completed';
            return '';
        },
        
        formatDate(dateStr) {
            if (!dateStr) return '';
            const date = new Date(dateStr);
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        }
    },
    filters: {
        currency(value) {
            return 'Rp ' + value.toLocaleString('id-ID');
        }
    },
    mounted() {
        this.loadData();
        
        document.addEventListener('keydown', this.handleKeyboard);
    },
    beforeDestroy() {
        window.removeEventListener('keydown', this.handleKeyboard);
    }
});
